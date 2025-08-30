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

    const notifications = [
      {
        id: '1',
        title: 'System Maintenance Scheduled',
        message: 'The system will undergo maintenance on Sunday from 2:00 AM to 4:00 AM EST. Please save your work before this time.',
        type: 'warning',
        recipients: 'all',
        status: 'sent',
        sentAt: new Date(Date.now() - 3600000).toISOString(),
        readCount: 245,
        totalRecipients: 312,
        createdBy: 'Admin',
        createdAt: new Date(Date.now() - 7200000).toISOString()
      },
      {
        id: '2',
        title: 'New Feature Release',
        message: 'We have released new analytics features for test performance tracking. Check out the updated dashboard!',
        type: 'success',
        recipients: 'moderators',
        status: 'sent',
        sentAt: new Date(Date.now() - 86400000).toISOString(),
        readCount: 18,
        totalRecipients: 23,
        createdBy: 'Admin',
        createdAt: new Date(Date.now() - 90000000).toISOString()
      },
      {
        id: '3',
        title: 'Security Update Required',
        message: 'Please update your passwords as part of our routine security enhancement. Use the password reset feature in your profile.',
        type: 'info',
        recipients: 'students',
        status: 'sent',
        sentAt: new Date(Date.now() - 172800000).toISOString(),
        readCount: 156,
        totalRecipients: 289,
        createdBy: 'Admin',
        createdAt: new Date(Date.now() - 176400000).toISOString()
      },
      {
        id: '4',
        title: 'Server Performance Alert',
        message: 'High server load detected. Monitoring the situation and will provide updates.',
        type: 'error',
        recipients: 'admins',
        status: 'failed',
        readCount: 0,
        totalRecipients: 5,
        createdBy: 'System',
        createdAt: new Date(Date.now() - 259200000).toISOString()
      },
      {
        id: '5',
        title: 'Weekly Newsletter',
        message: 'This week\'s highlights: 150 new users joined, 45 tests created, and 1,200 submissions completed.',
        type: 'info',
        recipients: 'all',
        status: 'scheduled',
        scheduledFor: new Date(Date.now() + 86400000).toISOString(),
        readCount: 0,
        totalRecipients: 312,
        createdBy: 'Admin',
        createdAt: new Date(Date.now() - 3600000).toISOString()
      }
    ]

    return NextResponse.json({ notifications })
  } catch (error) {
    console.error('Error fetching notifications:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}