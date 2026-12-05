import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, image: true, level: true, xp: true },
      orderBy: [{ level: 'desc' }, { xp: 'desc' }],
    })

    // Older profiles used their Clerk identifier as a fallback display name.
    const leaderboard = users.map(({ id, name, image, level, xp }) => ({
      id,
      name: /^user-user_|^user_|@/i.test(name) ? 'Learner' : name,
      image,
      level,
      xp,
    }))

    return NextResponse.json(leaderboard, {
      headers: { 'Cache-Control': 'no-store' },
    })
  } catch {
    return NextResponse.json(
      { error: 'Could not load the leaderboard' },
      { status: 500 }
    )
  }
}
