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
    const date = searchParams.get('date')
    const taskId = searchParams.get('taskId')

    if (taskId) {
      const task = await prisma.task.findUnique({
        where: { id: taskId }
      })
      return NextResponse.json(task)
    }

    if (date) {
      const tasks = await prisma.task.findMany({
        where: {
          userId,
          taskDate: date
        },
        orderBy: { startTime: 'asc' }
      })
      return NextResponse.json(tasks)
    }

    const tasks = await prisma.task.findMany({
      where: { userId },
      orderBy: { taskDate: 'desc' }
    })
    return NextResponse.json(tasks)
  } catch (error) {
    console.error('Tasks GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const taskData = await request.json()

    const task = await prisma.task.create({
      data: {
        userId: session.user.id,
        name: taskData.name,
        startTime: taskData.startTime,
        endTime: taskData.endTime,
        priority: taskData.priority || 'medium',
        category: taskData.category || 'Personal',
        status: taskData.status || 'pending',
        repeatType: taskData.repeatType || 'none',
        taskDate: taskData.taskDate || new Date().toISOString().split('T')[0],
        notes: taskData.notes
      }
    })

    return NextResponse.json(task)
  } catch (error) {
    console.error('Tasks POST error:', error)
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const taskId = searchParams.get('id')

    if (!taskId) {
      return NextResponse.json({ error: 'Task ID required' }, { status: 400 })
    }

    const updates = await request.json()

    const task = await prisma.task.update({
      where: { id: taskId },
      data: {
        ...updates,
        updatedAt: new Date()
      }
    })

    return NextResponse.json(task)
  } catch (error) {
    console.error('Tasks PATCH error:', error)
    return NextResponse.json({ error: 'Failed to update task' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const taskId = searchParams.get('id')

    if (!taskId) {
      return NextResponse.json({ error: 'Task ID required' }, { status: 400 })
    }

    await prisma.task.delete({
      where: { id: taskId }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Tasks DELETE error:', error)
    return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 })
  }
}