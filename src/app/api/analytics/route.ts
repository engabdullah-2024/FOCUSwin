import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { format, subDays, eachDayOfInterval } from 'date-fns'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const userId = session.user.id

    if (type === 'weekly') {
      const days = eachDayOfInterval({
        start: subDays(new Date(), 6),
        end: new Date()
      })

      const logs = await prisma.productivityLog.findMany({
        where: {
          userId,
          logDate: {
            gte: format(days[0], 'yyyy-MM-dd')
          }
        },
        orderBy: { logDate: 'asc' }
      })

      const result = days.map(day => {
        const dateStr = format(day, 'yyyy-MM-dd')
        const existing = logs.find(d => d.logDate === dateStr)
        return existing || {
          log_date: dateStr,
          pct: 0,
          done_tasks: 0,
          missed_tasks: 0,
          total_tasks: 0
        }
      })

      return NextResponse.json(result)
    }

    if (type === 'monthly') {
      const thirtyDaysAgo = format(subDays(new Date(), 30), 'yyyy-MM-dd')

      const logs = await prisma.productivityLog.findMany({
        where: {
          userId,
          logDate: { gte: thirtyDaysAgo }
        },
        orderBy: { logDate: 'asc' }
      })

      return NextResponse.json(logs)
    }

    if (type === 'streak') {
      const logs = await prisma.productivityLog.findMany({
        where: { userId },
        orderBy: { logDate: 'desc' },
        take: 30
      })

      let streak = 0
      const today = new Date()

      for (let i = 0; i < logs.length; i++) {
        const expected = format(subDays(today, i), 'yyyy-MM-dd')
        const log = logs.find(d => d.logDate === expected)
        if (log && log.pct >= 50) streak++
        else break
      }

      return NextResponse.json({ streak })
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  } catch (error) {
    console.error('Analytics GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const stats = await request.json()
    const userId = session.user.id
    const logDate = format(new Date(), 'yyyy-MM-dd')

    const log = await prisma.productivityLog.upsert({
      where: {
        userId_logDate: { userId, logDate }
      },
      update: {
        totalTasks: stats.total_tasks,
        doneTasks: stats.done_tasks,
        missedTasks: stats.missed_tasks,
        pct: stats.pct
      },
      create: {
        userId,
        logDate,
        totalTasks: stats.total_tasks,
        doneTasks: stats.done_tasks,
        missedTasks: stats.missed_tasks,
        pct: stats.pct,
        streak: 0
      }
    })

    return NextResponse.json(log)
  } catch (error) {
    console.error('Analytics POST error:', error)
    return NextResponse.json({ error: 'Failed to log analytics' }, { status: 500 })
  }
}