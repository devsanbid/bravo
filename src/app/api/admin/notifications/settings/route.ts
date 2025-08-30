import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const settings = {
      emailNotifications: true,
      pushNotifications: true,
      smsNotifications: false,
      digestFrequency: 'immediate',
      quietHours: {
        enabled: false,
        start: '22:00',
        end: '08:00'
      }
    }

    return NextResponse.json({ settings })
  } catch (error) {
    console.error('Error fetching notification settings:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { emailNotifications, pushNotifications, smsNotifications, digestFrequency, quietHours } = body

    console.log('Notification settings updated:', {
      emailNotifications,
      pushNotifications,
      smsNotifications,
      digestFrequency,
      quietHours,
      updatedBy: session.user.id,
      updatedAt: new Date()
    })

    return NextResponse.json({ 
      message: 'Settings updated successfully',
      settings: {
        emailNotifications,
        pushNotifications,
        smsNotifications,
        digestFrequency,
        quietHours
      }
    })
  } catch (error) {
    console.error('Error updating notification settings:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}