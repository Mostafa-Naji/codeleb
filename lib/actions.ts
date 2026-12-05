'use server'

import { createHash } from 'node:crypto'
import { prisma } from '@/lib/prisma'
import { currentUser } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { executeCode, generateTestRunner, compareOutputs } from '@/lib/piston'

export const checkAnswers = async (
  sectionId: string,
  prevState: { message: string | null; success?: boolean },
  formData: FormData
) => {
  const clerkUser = await currentUser()
  if (!clerkUser) throw new Error('Unauthorized')

  const exercises = await prisma.exercise.findMany({ where: { sectionId } })
  const allCorrect = exercises.length > 0 && exercises.every(exercise => {
    const answer = formData.get(`exercise-${exercise.id}`)
    if (typeof answer !== 'string' || !answer.trim()) return false
    if (exercise.type === 'TRUE_FALSE') {
      return /^(true|false)$/i.test(answer) &&
        answer.toLowerCase() === exercise.answer.toLowerCase()
    }
    return answer === exercise.answer
  })

  const user = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
  })
  if (!user) throw new Error('User not found')

  const completion = await prisma.sectionCompletion.findFirst({
    where: { userId: user.id, sectionId },
  })

  if (completion) {
    return { success: false, message: 'Section already completed' }
  }

  if (allCorrect) {
    const section = await prisma.section.findUnique({
      where: { id: sectionId },
    })
    if (!section) throw new Error('Section not found')

    await prisma.sectionCompletion.create({
      data: {
        userId: user.id,
        sectionId,
        studyPlanId: section.studyPlanId,
        completedAt: new Date(),
      },
    })

    await updateStreak(user.id)

    await prisma.user.update({
      where: { id: user.id },
      data: { xp: { increment: section.xp } },
    })

    revalidatePath(`/courses/${section.studyPlanId}/${sectionId}`)

    return {
      success: true,
      message: `All answers correct! Section completed and ${section.xp} XP added.`,
    }
  }

  return { success: false, message: 'Some answers are incorrect, try again' }
}

export async function getProfileUser() {
  const user = await currentUser()
  if (!user) throw new Error('Not authenticated')

  // Only the signed-in Clerk identity can create or update its profile.
  const primary = user.primaryEmailAddress
  if (!primary || primary.verification?.status !== 'verified') {
    throw new Error('A verified email address is required')
  }
  const alias = createHash('sha256').update(user.id).digest('hex').slice(0, 16)
  const details = {
    email: primary.emailAddress,
    name: user.username || `learner-${alias}`,
    image: user.imageUrl || '',
  }
  const dbUser = await prisma.user.upsert({
    where: { clerkId: user.id },
    create: { clerkId: user.id, ...details },
    update: details,
    select: { id: true, xp: true, level: true },
  })

  const level = getLevelFromTotalXP(dbUser.xp)
  if (level !== dbUser.level) {
    await prisma.user.updateMany({
      where: { id: dbUser.id, xp: dbUser.xp },
      data: { level },
    })
  }
  await updateStreak(dbUser.id)

  const profile = await prisma.user.findUnique({
    where: { clerkId: user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      level: true,
      xp: true,
      streak: true,
      lastStudiedAt: true,
      rank: true,
      challengeCompletions: {
        select: {
          id: true,
          completedAt: true,
          challenge: {
            select: { id: true, title: true, difficulty: true, xp: true },
          },
          studyPlan: { select: { id: true, title: true } },
        },
      },
      sectionCompletions: {
        select: {
          id: true,
          completedAt: true,
          section: { select: { id: true, title: true, order: true } },
          studyPlan: { select: { id: true, title: true } },
        },
      },
    },
  })

  if (!profile) throw new Error('User profile not found')

  return profile
}

function getLevelFromTotalXP(totalXP: number) {
  let level = 1
  let xpLeft = totalXP
  let xpNeeded = 100

  while (xpLeft >= xpNeeded) {
    xpLeft -= xpNeeded
    level++
    xpNeeded = Math.floor(xpNeeded * 1.2)
  }

  return level
}

async function updateStreak(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  })

  if (!user) throw new Error('User not found')

  const now = new Date()

  const today = new Date(now)
  today.setHours(0, 0, 0, 0)

  const lastDay = user.lastStudiedAt ? new Date(user.lastStudiedAt) : null
  let newStreak = user.streak ?? 0

  if (!lastDay) {
    newStreak = 1
  } else {
    const yesterday = new Date()
    yesterday.setDate(today.getDate() - 1)
    yesterday.setHours(0, 0, 0, 0)

    const lastStudiedDay = new Date(lastDay)
    lastStudiedDay.setHours(0, 0, 0, 0)

    if (lastStudiedDay.getTime() === today.getTime()) {
      newStreak = user.streak
    } else if (lastStudiedDay.getTime() === yesterday.getTime()) {
      newStreak = user.streak + 1
    } else {
      newStreak = 1
    }
  }

  return await prisma.user.update({
    where: { id: userId },
    data: {
      streak: newStreak,
      lastStudiedAt: now,
    },
  })
}

export const submitChallenge = async (
  challengeId: string,
  prevState: { success: boolean; output: string } | null,
  formData: FormData
) => {
  try {
    const clerkUser = await currentUser()
    if (!clerkUser) throw new Error('Unauthorized')

    const user = await prisma.user.findUnique({
      where: { clerkId: clerkUser.id },
    })
    if (!user) throw new Error('User not found')

    const solution = formData.get('solution')?.toString() || ''
    if (!solution) throw new Error('No solution provided')

    // Get challenge details with test cases
    const challenge = await prisma.challenge.findUnique({
      where: { id: challengeId },
      include: {
        testCases: true,
      },
    })
    if (!challenge) throw new Error('Challenge not found')

    // Check if user has already completed this challenge
    const existingCompletion = await prisma.challengeCompletion.findUnique({
      where: {
        userId_challengeId: {
          userId: user.id,
          challengeId,
        },
      },
    })
    if (existingCompletion) {
      return {
        success: false,
        output: 'You have already completed this challenge.',
      }
    }

    if (!challenge.testCases.length) {
      return { success: false, output: 'No test cases are available yet.' }
    }

    // Run test cases
    for (const testCase of challenge.testCases) {
      const runnerCode = generateTestRunner(
        challenge.language,
        challenge.functionName,
        solution,
        {
          input: testCase.input as Record<string, unknown>,
          output: testCase.output,
        }
      )

      const result = await executeCode(challenge.language, runnerCode)

      // Check for compilation or runtime errors
      if (result.run.stderr || result.run.code !== 0) {
        return {
          success: false,
          output: `Error: ${result.run.stderr || result.run.output}`,
        }
      }

      const testPassed = compareOutputs(
        testCase.output,
        result.run.stdout,
        challenge.language
      )
      if (!testPassed) {
        // Return on first failed test case
        return {
          success: false,
          output: `Test case failed:\nInput: ${JSON.stringify(
            testCase.input
          )}\nExpected: ${JSON.stringify(testCase.output)}\nGot: ${
            result.run.stdout
          }`,
        }
      }
    }

    // If we get here, all tests passed
    // Record completion and award XP
    await prisma.challengeCompletion.create({
      data: {
        userId: user.id,
        challengeId,
        studyPlanId: challenge.studyPlanId,
      },
    })

    await updateStreak(user.id)

    await prisma.user.update({
      where: { id: user.id },
      data: {
        xp: {
          increment: challenge.xp,
        },
      },
    })

    revalidatePath(
      `/courses/${challenge.studyPlanId}/challenges/${challengeId}`
    )

    return {
      success: true,
      output: `Congratulations! All test cases passed. You earned ${challenge.xp} XP!`,
    }
  } catch {
    return {
      success: false,
      output: 'Could not check your solution. Please try again.',
    }
  }
}
