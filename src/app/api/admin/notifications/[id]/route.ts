import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = params

    if (!id) {
      return NextResponse.json({ error: 'Notification ID is required' }, { status: 400 })
    }

    console.log('Deleting notification:', {
      id,
      deletedBy: session.user.id,
      deletedAt: new Date().toISOString()
    })

    return NextResponse.json({ 
      message: 'Notification deleted successfully',
      deletedId: id
    })
  } catch (error) {
    console.error('Error deleting notification:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = params

    if (!id) {
      return NextResponse.json({ error: 'Notification ID is required' }, { status: 400 })
    }

    const notification = {
      id,
      title: 'Sample Notification',
      message: 'This is a sample notification message.',
      type: 'info',
      recipients: 'all',
      status: 'sent',
      sentAt: new Date().toISOString(),
      readCount: 150,
      totalRecipients: 312,
      createdBy: 'Admin',
      createdAt: new Date().toISOString(),
      deliveryDetails: {
        email: { sent: 312, delivered: 310, opened: 245, clicked: 89 },
        push: { sent: 298, delivered: 295, opened: 156 },
        sms: { sent: 0, delivered: 0 }
      }
    }

    return NextResponse.json({ notification })
  } catch (error) {
    console.error('Error fetching notification:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}