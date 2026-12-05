import { prisma } from '@/lib/prisma'
import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const section = await prisma.section.findUnique({
      where: { id: id },
      include: {
        subsections: true,
        exercises: {
          select: { id: true, type: true, question: true, options: true },
        },
      },
    })

    if (!section) {
      return NextResponse.json({ error: 'Section not found' }, { status: 404 })
    }

    const completion = await prisma.sectionCompletion.findFirst({
      where: {
        sectionId: id,
        user: {
          clerkId: userId,
        },
      },
    })

    return NextResponse.json({
      ...section,
      isCompleted: Boolean(completion),
    })
  } catch (error) {
    console.error('Error fetching section:', error)
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}
