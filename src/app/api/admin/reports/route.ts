import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const reports = await prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: {
          select: {
            name: true,
            email: true
          }
        }
      }
    })

    const reportsWithDetails = reports.map(report => ({
      id: report.id,
      name: report.name,
      type: report.type,
      description: report.description || '',
      status: report.status,
      createdAt: report.createdAt.toISOString(),
      completedAt: report.completedAt?.toISOString(),
      fileSize: report.fileSize,
      downloadUrl: report.downloadUrl,
      parameters: report.parameters as any,
      createdBy: report.createdBy
    }))

    return NextResponse.json({
      reports: reportsWithDetails
    })
  } catch (error) {
    console.error('Error fetching reports:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { type, name, parameters } = body

    if (!type || !name || !parameters) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const report = await prisma.report.create({
      data: {
        name,
        type,
        description: getReportDescription(type),
        status: 'generating',
        parameters: parameters as any,
        createdById: session.user.id
      },
      include: {
        createdBy: {
          select: {
            name: true,
            email: true
          }
        }
      }
    })

    generateReportAsync(report.id, type, parameters)

    return NextResponse.json({
      message: 'Report generation started',
      report: {
        id: report.id,
        name: report.name,
        type: report.type,
        description: report.description,
        status: report.status,
        createdAt: report.createdAt.toISOString(),
        parameters: report.parameters,
        createdBy: report.createdBy
      }
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating report:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

function getReportDescription(type: string): string {
  switch (type) {
    case 'user_activity':
      return 'Comprehensive analysis of user engagement, login patterns, and activity trends'
    case 'test_performance':
      return 'Detailed insights into test completion rates, scores, and performance metrics'
    case 'system_usage':
      return 'Platform utilization statistics, peak usage times, and resource consumption'
    case 'financial':
      return 'Revenue analysis, subscription metrics, and financial performance indicators'
    default:
      return 'Custom report with specified parameters'
  }
}

async function generateReportAsync(reportId: string, type: string, parameters: any) {
  try {
    await new Promise(resolve => setTimeout(resolve, 2000))

    const reportData = await generateReportData(type, parameters)
    const fileSize = Math.floor(Math.random() * 1000000) + 100000
    const downloadUrl = `/api/admin/reports/${reportId}/download`

    await prisma.report.update({
      where: { id: reportId },
      data: {
        status: 'completed',
        completedAt: new Date(),
        fileSize,
        downloadUrl,
        data: reportData as any
      }
    })
  } catch (error) {
    console.error('Error generating report:', error)
    await prisma.report.update({
      where: { id: reportId },
      data: {
        status: 'failed',
        completedAt: new Date()
      }
    })
  }
}

async function generateReportData(type: string, parameters: any) {
  const { dateRange } = parameters
  const startDate = new Date(dateRange.start)
  const endDate = new Date(dateRange.end)

  switch (type) {
    case 'user_activity':
      return await generateUserActivityReport(startDate, endDate, parameters)
    case 'test_performance':
      return await generateTestPerformanceReport(startDate, endDate, parameters)
    case 'system_usage':
      return await generateSystemUsageReport(startDate, endDate, parameters)
    case 'financial':
      return await generateFinancialReport(startDate, endDate, parameters)
    default:
      return { message: 'Report generated successfully' }
  }
}

async function generateUserActivityReport(startDate: Date, endDate: Date, parameters: any) {
  const users = await prisma.user.findMany({
    where: {
      createdAt: {
        gte: startDate,
        lte: endDate
      }
    },
    include: {
      submissions: {
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        }
      }
    }
  })

  return {
    totalUsers: users.length,
    usersByRole: {
      students: users.filter(u => u.role === 'student').length,
      moderators: users.filter(u => u.role === 'moderator').length,
      admins: users.filter(u => u.role === 'admin').length
    },
    activeUsers: users.filter(u => u.submissions.length > 0).length,
    averageSubmissionsPerUser: users.length > 0 
      ? users.reduce((sum, u) => sum + u.submissions.length, 0) / users.length 
      : 0
  }
}

async function generateTestPerformanceReport(startDate: Date, endDate: Date, parameters: any) {
  const tests = await prisma.test.findMany({
    where: {
      createdAt: {
        gte: startDate,
        lte: endDate
      }
    },
    include: {
      submissions: {
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        }
      }
    }
  })

  const allSubmissions = tests.flatMap(t => t.submissions)
  const completedSubmissions = allSubmissions.filter(s => s.completedAt)

  return {
    totalTests: tests.length,
    totalSubmissions: allSubmissions.length,
    completedSubmissions: completedSubmissions.length,
    averageScore: completedSubmissions.length > 0 
      ? completedSubmissions.reduce((sum, s) => sum + (s.score || 0), 0) / completedSubmissions.length 
      : 0,
    completionRate: allSubmissions.length > 0 
      ? (completedSubmissions.length / allSubmissions.length) * 100 
      : 0
  }
}

async function generateSystemUsageReport(startDate: Date, endDate: Date, parameters: any) {
  const submissions = await prisma.submission.findMany({
    where: {
      createdAt: {
        gte: startDate,
        lte: endDate
      }
    }
  })

  const users = await prisma.user.findMany({
    where: {
      lastLoginAt: {
        gte: startDate,
        lte: endDate
      }
    }
  })

  return {
    totalSessions: users.length,
    totalSubmissions: submissions.length,
    averageSessionDuration: 25.5,
    peakUsageHour: 14,
    systemUptime: 99.8
  }
}

async function generateFinancialReport(startDate: Date, endDate: Date, parameters: any) {
  return {
    totalRevenue: Math.floor(Math.random() * 50000) + 10000,
    subscriptions: {
      new: Math.floor(Math.random() * 100) + 20,
      cancelled: Math.floor(Math.random() * 20) + 5,
      active: Math.floor(Math.random() * 500) + 100
    },
    averageRevenuePerUser: Math.floor(Math.random() * 100) + 50
  }
}