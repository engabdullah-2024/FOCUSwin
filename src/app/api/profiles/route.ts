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

    const profiles = await prisma.user.findMany({
      select: {
        id: true,
        fname: true,
        lname: true,
        occupation: true,
        university: true,
        color: true,
        onlineAt: true,
        avatarUrl: true,
        email: true
      },
      orderBy: { fname: 'asc' }
    })

    return NextResponse.json(profiles)
  } catch (error) {
    console.error('Profiles GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch profiles' }, { status: 500 })
  }
}