import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const userId = session.user.id

    const sessions = await prisma.pomodoroSession.findMany({
      where: { userId },
      orderBy: { startedAt: 'desc' },
      take: 50
    })

    return NextResponse.json(sessions)
  } catch (error) {
    console.error('Pomodoro GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const sessionData = await request.json()

    const pomodoroSession = await prisma.pomodoroSession.create({
      data: {
        userId: session.user.id,
        taskId: sessionData.taskId,
        duration: sessionData.duration || 25,
        completed: sessionData.completed || false,
        endedAt: sessionData.endedAt
      }
    })

    return NextResponse.json(pomodoroSession)
  } catch (error) {
    console.error('Pomodoro POST error:', error)
    return NextResponse.json({ error: 'Failed to create session' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get('id')

    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID required' }, { status: 400 })
    }

    const updates = await request.json()

    const pomodoroSession = await prisma.pomodoroSession.update({
      where: { id: sessionId },
      data: updates
    })

    return NextResponse.json(pomodoroSession)
  } catch (error) {
    console.error('Pomodoro PATCH error:', error)
    return NextResponse.json({ error: 'Failed to update session' }, { status: 500 })
  }
}