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
      autoBackup: true,
      frequency: 'daily',
      retentionDays: 30,
      includeFiles: true,
      includeDatabase: true,
      compression: true
    }

    return NextResponse.json({ settings })
  } catch (error) {
    console.error('Error fetching backup settings:', error)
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
    const { autoBackup, frequency, retentionDays, includeFiles, includeDatabase, compression } = body

    console.log('Backup settings updated:', {
      autoBackup,
      frequency,
      retentionDays,
      includeFiles,
      includeDatabase,
      compression,
      updatedBy: session.user.id,
      updatedAt: new Date()
    })

    return NextResponse.json({ 
      message: 'Settings updated successfully',
      settings: {
        autoBackup,
        frequency,
        retentionDays,
        includeFiles,
        includeDatabase,
        compression
      }
    })
  } catch (error) {
    console.error('Error updating backup settings:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}