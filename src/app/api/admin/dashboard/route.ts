import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import Test from '@/models/Test'
import TestResult from '@/models/TestResult'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await dbConnect()

    const [users, tests, submissions, recentActivities] = await Promise.all([
      User.find({}, {
        _id: 1,
        role: 1,
        createdAt: 1,
        lastLogin: 1
      }).lean(),
      Test.find({}, {
        _id: 1,
        status: 1,
        createdAt: 1
      }).lean(),
      TestResult.find({
        completedAt: { $ne: null }
      }, {
        _id: 1,
        score: 1,
        completedAt: 1,
        userId: 1,
        testId: 1
      })
      .populate('userId', 'name email')
      .populate('testId', 'title')
      .sort({ completedAt: -1 })
      .limit(20)
      .lean(),
      User.find({
        createdAt: {
          $gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
        }
      }, {
        _id: 1,
        name: 1,
        email: 1,
        role: 1,
        createdAt: 1
      })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean()
    ])

    const totalUsers = users.length
    const totalStudents = users.filter(u => u.role === 'student').length
    const totalModerators = users.filter(u => u.role === 'moderator').length
    const totalTests = tests.length
    const publishedTests = tests.filter(t => t.status === 'published').length
    
    const now = new Date()
    const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000)
    const activeUsers = users.filter(u => 
      u.lastLogin && new Date(u.lastLogin) > last24Hours
    ).length

    const completedSubmissions = submissions.filter(s => s.completedAt)
    const averageScore = completedSubmissions.length > 0 
      ? Math.round(completedSubmissions.reduce((sum, s) => sum + s.score, 0) / completedSubmissions.length)
      : 0

    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    const recentUsers = users.filter(u => new Date(u.createdAt) > last30Days)
    const userGrowthRate = totalUsers > 0 ? Math.round((recentUsers.length / totalUsers) * 100) : 0

    const systemHealth = 98
    const storageUsed = 65
    const totalRevenue = 12500

    const systemMetrics = [
      { name: 'CPU Usage', value: 45, unit: '%', status: 'good', change: -2 },
      { name: 'Memory Usage', value: 68, unit: '%', status: 'warning', change: 5 },
      { name: 'Database Size', value: 2.4, unit: 'GB', status: 'good', change: 0.1 },
      { name: 'Response Time', value: 120, unit: 'ms', status: 'good', change: -10 }
    ]

    const recentActivityData = [
      ...recentActivities.slice(0, 3).map(user => ({
        id: `reg-${user._id}`,
        type: 'user_registration',
        description: `New ${user.role} registered: ${user.name}`,
        timestamp: user.createdAt.toISOString(),
        severity: 'info'
      })),
      ...completedSubmissions.slice(0, 2).map(submission => ({
        id: `test-${submission._id}`,
        type: 'test_completion',
        description: `${submission.testId?.title || 'Test'} completed by ${submission.userId?.name || 'User'}`,
        timestamp: submission.completedAt?.toISOString() || '',
        severity: 'info'
      }))
    ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 5)

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const userGrowthData = []
    
    for (let i = 3; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1)
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0)
      
      const monthUsers = users.filter(u => {
        const createdAt = new Date(u.createdAt)
        return createdAt >= monthStart && createdAt <= monthEnd
      })
      
      const monthStudents = monthUsers.filter(u => u.role === 'student').length
      const monthModerators = monthUsers.filter(u => u.role === 'moderator').length
      
      userGrowthData.push({
        month: monthNames[date.getMonth()],
        students: monthStudents,
        moderators: monthModerators,
        total: monthUsers.length
      })
    }

    const stats = {
      totalUsers,
      totalStudents,
      totalModerators,
      totalTests,
      publishedTests,
      totalRevenue,
      activeUsers,
      systemHealth,
      storageUsed,
      averageScore,
      userGrowthRate
    }

    return NextResponse.json({
      stats,
      systemMetrics,
      recentActivities: recentActivityData,
      userGrowth: userGrowthData
    })
  } catch (error) {
    console.error('Error fetching admin dashboard data:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}