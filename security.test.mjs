import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import ts from 'typescript'

// Exercise the actual route and action code with synthetic records only.
function load(path, prisma = {}, user = null) {
  const mocks = {
    '@/lib/prisma': { prisma },
    '@clerk/nextjs/server': {
      currentUser: async () => user,
      auth: async () => ({ userId: user?.id }),
    },
    'node:crypto': { createHash },
    'next/server': { NextResponse: Response },
    'next/cache': { revalidatePath() {} },
    '@/lib/piston': {},
  }
  const { outputText } = ts.transpileModule(readFileSync(path, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  })
  const result = {}
  new Function('exports', 'require', outputText)(result, name => {
    assert.ok(Object.hasOwn(mocks, name), 'Unexpected dependency: ' + name)
    return mocks[name]
  })
  return result
}

const users = 'app/api/users/route.ts'
const sections = 'app/api/sections/[id]/route.ts'
const actions = 'lib/actions.ts'
const session = {
  id: 'user_test',
  primaryEmailAddress: { emailAddress: 'test@example.invalid', verification: { status: 'verified' } },
}
const ctx = { params: Promise.resolve({ id: 'intro' }) }

test('leaderboard selects and returns public fields only', async () => {
  const visible = { id: '1', name: 'Student', image: '/logo.png', level: 2, xp: 110 }
  let query
  const { GET } = load(users, { user: { findMany: async q => {
    query = q
    return [{ ...visible, email: 'private@example.invalid', clerkId: 'user_test' },
      { ...visible, name: 'user-user_test' }, { ...visible, name: 'email@example.invalid' }]
  } } })
  const res = await GET()
  assert.equal(res.headers.get('cache-control'), 'no-store')
  const rows = await res.json()
  assert.deepEqual(Object.keys(query.select).sort(), Object.keys(visible).sort())
  assert.deepEqual(query.orderBy, [{ level: 'desc' }, { xp: 'desc' }])
  assert.deepEqual(rows[0], visible)
  assert.deepEqual(rows.slice(1).map(row => row.name), ['Learner', 'Learner'])
})

test('database errors stay out of the leaderboard response', async () => {
  const { GET } = load(users, { user: { findMany: async () => { throw Error('secret') } } })
  const res = await GET()
  assert.equal(res.status, 500)
  assert.doesNotMatch(await res.text(), /secret/)
})

test('section access requires a session and excludes the answer key', async () => {
  assert.equal((await load(sections).GET(null, ctx)).status, 401)
  let query
  const { GET } = load(sections, {
    section: { findUnique: async q => { query = q; return { exercises: [] } } },
    sectionCompletion: { findFirst: async () => null },
  }, session)
  assert.equal((await GET(null, ctx)).status, 200)
  assert.deepEqual(query.include.exercises.select, { id: true, type: true, question: true, options: true })
})

test('profile changes reject missing or unverified sessions', async () => {
  const api = load(actions)
  await assert.rejects(api.getProfileUser(), /authenticated/)
  assert.equal(api.updateUserLevel, undefined)
  assert.equal(api.updateStreak, undefined)
  assert.equal(api.createOrUpdateUser, undefined)
  await assert.rejects(load(actions, {}, { id: 'fake' }).getProfileUser(), /verified/)
})

test('profile writes use the Clerk session and stored XP', async () => {
  const account = { id: 'mine', xp: 110, level: 1, streak: 0 }
  let sync, level
  const api = load(actions, { user: {
    upsert: async q => { sync = q; return account },
    updateMany: async q => { level = q },
    findUnique: async () => account,
    update: async () => account,
  } }, session)
  await api.getProfileUser({ id: 'someone-else', xp: 99999 })
  assert.deepEqual(sync.where, { clerkId: session.id })
  assert.equal(sync.update.email, session.primaryEmailAddress.emailAddress)
  assert.ok(!sync.update.name.includes(session.id))
  assert.deepEqual(level, { where: { id: 'mine', xp: 110 }, data: { level: 2 } })
})

test('empty or missing answers never earn points, including false questions', async () => {
  const exercises = []
  const api = load(actions, {
    exercise: { findMany: async () => exercises },
    user: { findUnique: async () => ({ id: 'mine' }) },
    sectionCompletion: { findFirst: async () => null },
  }, session)
  const check = () => api.checkAnswers('intro', {}, new FormData())
  assert.equal((await check()).success, false)
  exercises.push({ id: 'a', type: 'TRUE_FALSE', answer: 'false' })
  assert.equal((await check()).success, false)
})

test('questions of the same type are graded independently', async () => {
  const exercises = ['true', 'false'].map((answer, id) => ({ id, type: 'TRUE_FALSE', answer }))
  let awarded = 0
  const api = load(actions, {
    exercise: { findMany: async () => exercises },
    user: { findUnique: async () => ({ id: 'mine' }), update: async q => { awarded += q.data.xp?.increment ?? 0 } },
    section: { findUnique: async () => ({ studyPlanId: 'plan', xp: 50 }) },
    sectionCompletion: { findFirst: async () => null, create: async () => ({}) },
  }, session)
  const form = new FormData()
  form.set('exercise-0', 'True')
  form.set('exercise-1', 'False')
  assert.equal((await api.checkAnswers('intro', {}, form)).success, true)
  assert.equal(awarded, 50)
})
