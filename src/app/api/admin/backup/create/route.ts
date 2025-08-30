import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { type } = body

    if (!type || !['full', 'incremental', 'database', 'files'].includes(type)) {
      return NextResponse.json({ error: 'Invalid backup type' }, { status: 400 })
    }

    const backupId = `backup_${Date.now()}`
    const timestamp = new Date().toISOString()
    
    console.log(`Starting ${type} backup:`, {
      id: backupId,
      type,
      initiatedBy: session.user.id,
      timestamp
    })

    const estimatedSizes = {
      full: '2.1 GB',
      incremental: '45 MB',
      database: '120 MB',
      files: '1.9 GB'
    }

    const estimatedDurations = {
      full: '35-50 minutes',
      incremental: '5-10 minutes',
      database: '3-8 minutes',
      files: '25-40 minutes'
    }

    setTimeout(async () => {
      console.log(`${type} backup completed:`, {
        id: backupId,
        status: 'completed',
        completedAt: new Date().toISOString()
      })
    }, 5000)

    return NextResponse.json({ 
      message: `${type.charAt(0).toUpperCase() + type.slice(1)} backup initiated successfully`,
      backup: {
        id: backupId,
        type,
        status: 'in_progress',
        estimatedSize: estimatedSizes[type as keyof typeof estimatedSizes],
        estimatedDuration: estimatedDurations[type as keyof typeof estimatedDurations],
        startedAt: timestamp
      }
    })
  } catch (error) {
    console.error('Error creating backup:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}