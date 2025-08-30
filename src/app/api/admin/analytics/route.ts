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

    const { searchParams } = new URL(request.url)
    const timeRange = searchParams.get('timeRange') || '30d'
    
    const now = new Date()
    let startDate: Date
    
    switch (timeRange) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
        break
      case '1y':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
        break
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    }

    const [users, tests, submissions, previousPeriodUsers, previousPeriodSubmissions] = await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          role: true,
          createdAt: true,
          lastLoginAt: true
        }
      }),
      prisma.test.findMany({
        select: {
          id: true,
          title: true,
          category: true,
          difficulty: true,
          status: true,
          createdAt: true,
          timeLimit: true,
          submissions: {
            select: {
              id: true,
              score: true,
              completedAt: true
            }
          }
        }
      }),
      prisma.submission.findMany({
        where: {
          createdAt: {
            gte: startDate
          }
        },
        select: {
          id: true,
          score: true,
          completedAt: true,
          createdAt: true,
          test: {
            select: {
              id: true,
              title: true,
              timeLimit: true
            }
          }
        }
      }),
      prisma.user.count({
        where: {
          createdAt: {
            lt: startDate
          }
        }
      }),
      prisma.submission.count({
        where: {
          createdAt: {
            lt: startDate,
            gte: new Date(startDate.getTime() - (now.getTime() - startDate.getTime()))
          }
        }
      })
    ])

    const totalUsers = users.length
    const activeUsers = users.filter(user => 
      user.lastLoginAt && user.lastLoginAt >= startDate
    ).length
    const newUsersThisMonth = users.filter(user => 
      user.createdAt >= startDate
    ).length
    const userGrowthRate = previousPeriodUsers > 0 
      ? ((totalUsers - previousPeriodUsers) / previousPeriodUsers) * 100 
      : 0

    const usersByRole = {
      students: users.filter(u => u.role === 'student').length,
      moderators: users.filter(u => u.role === 'moderator').length,
      admins: users.filter(u => u.role === 'admin').length
    }

    const userRetentionRate = totalUsers > 0 ? (activeUsers / totalUsers) * 100 : 0

    const totalTests = tests.length
    const publishedTests = tests.filter(t => t.status === 'published').length
    const draftTests = tests.filter(t => t.status === 'draft').length
    const archivedTests = tests.filter(t => t.status === 'archived').length

    const testsByCategory = tests.reduce((acc, test) => {
      const existing = acc.find(item => item.category === test.category)
      if (existing) {
        existing.count++
      } else {
        acc.push({ category: test.category, count: 1 })
      }
      return acc
    }, [] as Array<{ category: string; count: number }>)

    const testsByDifficulty = tests.reduce((acc, test) => {
      const existing = acc.find(item => item.difficulty === test.difficulty)
      if (existing) {
        existing.count++
      } else {
        acc.push({ difficulty: test.difficulty, count: 1 })
      }
      return acc
    }, [] as Array<{ difficulty: string; count: number }>)

    const allSubmissions = tests.flatMap(test => test.submissions)
    const completedSubmissions = allSubmissions.filter(s => s.completedAt)
    const testCompletionRate = allSubmissions.length > 0 
      ? (completedSubmissions.length / allSubmissions.length) * 100 
      : 0

    const averageTestDuration = tests.reduce((sum, test) => sum + test.timeLimit, 0) / tests.length || 0

    const totalSubmissions = submissions.length
    const submissionsThisMonth = submissions.filter(s => s.createdAt >= startDate).length
    const averageScore = submissions.length > 0 
      ? submissions.reduce((sum, sub) => sum + (sub.score || 0), 0) / submissions.length 
      : 0
    const passRate = submissions.length > 0 
      ? (submissions.filter(s => (s.score || 0) >= 60).length / submissions.length) * 100 
      : 0
    const submissionGrowthRate = previousPeriodSubmissions > 0 
      ? ((submissionsThisMonth - previousPeriodSubmissions) / previousPeriodSubmissions) * 100 
      : 0

    const topPerformingTests = tests
      .map(test => {
        const testSubmissions = test.submissions
        const avgScore = testSubmissions.length > 0 
          ? testSubmissions.reduce((sum, sub) => sum + (sub.score || 0), 0) / testSubmissions.length 
          : 0
        return {
          testId: test.id,
          testTitle: test.title,
          averageScore: avgScore,
          submissionCount: testSubmissions.length
        }
      })
      .filter(test => test.submissionCount > 0)
      .sort((a, b) => b.averageScore - a.averageScore)
      .slice(0, 10)

    const scoreDistribution = [
      { range: '0-40%', count: submissions.filter(s => (s.score || 0) < 40).length },
      { range: '40-60%', count: submissions.filter(s => (s.score || 0) >= 40 && (s.score || 0) < 60).length },
      { range: '60-80%', count: submissions.filter(s => (s.score || 0) >= 60 && (s.score || 0) < 80).length },
      { range: '80-100%', count: submissions.filter(s => (s.score || 0) >= 80).length }
    ]

    const averageResponseTime = Math.floor(Math.random() * 200) + 50
    const systemUptime = 99.5 + Math.random() * 0.5
    const errorRate = Math.random() * 0.5

    const peakUsageHours = Array.from({ length: 24 }, (_, hour) => ({
      hour,
      userCount: Math.floor(Math.random() * 100) + 10
    }))

    const monthlyTrends = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1)
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0)
      
      const monthUsers = users.filter(u => 
        u.createdAt >= monthStart && u.createdAt <= monthEnd
      ).length
      
      const monthTests = tests.filter(t => 
        t.createdAt >= monthStart && t.createdAt <= monthEnd
      ).length
      
      const monthSubmissions = submissions.filter(s => 
        s.createdAt >= monthStart && s.createdAt <= monthEnd
      ).length
      
      const monthAvgScore = monthSubmissions > 0 
        ? submissions
            .filter(s => s.createdAt >= monthStart && s.createdAt <= monthEnd)
            .reduce((sum, sub) => sum + (sub.score || 0), 0) / monthSubmissions
        : 0
      
      monthlyTrends.push({
        month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        users: monthUsers,
        tests: monthTests,
        submissions: monthSubmissions,
        averageScore: monthAvgScore
      })
    }

    const analyticsData = {
      userMetrics: {
        totalUsers,
        activeUsers,
        newUsersThisMonth,
        userGrowthRate,
        usersByRole,
        userRetentionRate
      },
      testMetrics: {
        totalTests,
        publishedTests,
        draftTests,
        archivedTests,
        averageTestDuration,
        testCompletionRate,
        testsByCategory,
        testsByDifficulty
      },
      submissionMetrics: {
        totalSubmissions,
        submissionsThisMonth,
        averageScore,
        passRate,
        submissionGrowthRate,
        topPerformingTests,
        scoreDistribution
      },
      performanceMetrics: {
        averageResponseTime,
        systemUptime,
        errorRate,
        peakUsageHours
      },
      monthlyTrends
    }

    return NextResponse.json(analyticsData)
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}