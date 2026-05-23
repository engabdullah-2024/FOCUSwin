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
    const type = searchParams.get('type')
    const userId = session.user.id

    if (type === 'pending') {
      const requests = await prisma.friendship.findMany({
        where: {
          addressee: userId,
          status: 'pending'
        },
        include: {
          requesterUser: {
            select: {
              id: true,
              fname: true,
              lname: true,
              occupation: true,
              color: true
            }
          }
        }
      })
      return NextResponse.json(requests)
    }

    const friendships = await prisma.friendship.findMany({
      where: {
        OR: [
          { requester: userId },
          { addressee: userId }
        ],
        status: 'accepted'
      },
      include: {
        requesterUser: {
          select: {
            id: true,
            fname: true,
            lname: true,
            occupation: true,
            color: true,
            university: true,
            onlineAt: true
          }
        },
        addresseeUser: {
          select: {
            id: true,
            fname: true,
            lname: true,
            occupation: true,
            color: true,
            university: true,
            onlineAt: true
          }
        }
      }
    })

    const friends = friendships.map(f => {
      const friend = f.requesterUser.id === userId
        ? f.addresseeUser
        : f.requesterUser
      return { ...friend, friendshipId: f.id }
    })

    return NextResponse.json(friends)
  } catch (error) {
    console.error('Friends GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch friends' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action')
    const userId = session.user.id

    if (action === 'request') {
      const { addresseeEmail } = await request.json()

      const addresseeUser = await prisma.user.findUnique({
        where: { email: addresseeEmail }
      })

      if (!addresseeUser) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 })
      }

      const existing = await prisma.friendship.findFirst({
        where: {
          OR: [
            { requester: userId, addressee: addresseeUser.id },
            { requester: addresseeUser.id, addressee: userId }
          ]
        }
      })

      if (existing) {
        return NextResponse.json({ error: 'Friendship already exists' }, { status: 400 })
      }

      const friendship = await prisma.friendship.create({
        data: {
          requester: userId,
          addressee: addresseeUser.id
        }
      })

      return NextResponse.json(friendship)
    }

    if (action === 'accept') {
      const { requestId } = await request.json()

      const friendship = await prisma.friendship.update({
        where: { id: requestId },
        data: { status: 'accepted' }
      })

      return NextResponse.json(friendship)
    }

    if (action === 'remove') {
      const { friendshipId } = await request.json()

      await prisma.friendship.delete({
        where: { id: friendshipId }
      })

      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Friends POST error:', error)
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 })
  }
}