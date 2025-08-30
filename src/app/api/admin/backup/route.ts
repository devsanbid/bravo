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

    const backups = [
      {
        id: '1',
        name: 'Full System Backup - ' + new Date().toLocaleDateString(),
        type: 'full',
        size: '2.4 GB',
        status: 'completed',
        createdAt: new Date(Date.now() - 86400000).toLocaleDateString(),
        duration: '45 minutes',
        downloadUrl: '/api/admin/backup/1/download'
      },
      {
        id: '2',
        name: 'Database Backup - ' + new Date(Date.now() - 172800000).toLocaleDateString(),
        type: 'database',
        size: '156 MB',
        status: 'completed',
        createdAt: new Date(Date.now() - 172800000).toLocaleDateString(),
        duration: '8 minutes',
        downloadUrl: '/api/admin/backup/2/download'
      },
      {
        id: '3',
        name: 'Incremental Backup - ' + new Date(Date.now() - 259200000).toLocaleDateString(),
        type: 'incremental',
        size: '89 MB',
        status: 'completed',
        createdAt: new Date(Date.now() - 259200000).toLocaleDateString(),
        duration: '12 minutes',
        downloadUrl: '/api/admin/backup/3/download'
      },
      {
        id: '4',
        name: 'Files Backup - ' + new Date(Date.now() - 345600000).toLocaleDateString(),
        type: 'files',
        size: '1.8 GB',
        status: 'failed',
        createdAt: new Date(Date.now() - 345600000).toLocaleDateString(),
        duration: '0 minutes'
      },
      {
        id: '5',
        name: 'Scheduled Full Backup',
        type: 'full',
        size: '0 MB',
        status: 'scheduled',
        createdAt: new Date(Date.now() + 86400000).toLocaleDateString(),
        duration: 'Pending'
      }
    ]

    return NextResponse.json({ backups })
  } catch (error) {
    console.error('Error fetching backups:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}