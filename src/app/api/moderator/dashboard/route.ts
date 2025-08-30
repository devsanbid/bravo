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
    
    if (!session || session.user.role !== 'moderator') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await dbConnect()

    const [totalStudents, activeTests, pendingReviews, testsCreated, averageScoreData] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      
      Test.countDocuments({ status: 'active' }),
      
      TestResult.countDocuments({
        status: 'completed'
      }),
      
      Test.countDocuments({ createdBy: session.user.id }),
      
      TestResult.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, avgPercentage: { $avg: '$percentage' } } }
      ])
    ])

    const recentStudents = await User.find(
      { role: 'student' },
      { _id: 1, name: 1, email: 1, createdAt: 1 }
    )
    .sort({ createdAt: -1 })
    .limit(10)
    .lean()

    const studentIds = recentStudents.map(s => s._id)
    const studentTestResults = await TestResult.find(
      { userId: { $in: studentIds }, status: 'completed' },
      { userId: 1, percentage: 1 }
    ).lean()

    const testOverviews = await Test.find(
      {},
      { _id: 1, title: 1, category: 1, status: 1, createdAt: 1 }
    )
    .sort({ createdAt: -1 })
    .limit(10)
    .lean()

    const testIds = testOverviews.map(t => t._id)
    const testResults = await TestResult.find(
      { testId: { $in: testIds }, status: 'completed' },
      { testId: 1, percentage: 1 }
    ).lean()

    const pendingReviewsData = await TestResult.find(
      { status: 'completed' },
      { _id: 1, submittedAt: 1, userId: 1, testId: 1 }
    )
    .populate('userId', 'name')
    .populate('testId', 'title')
    .sort({ submittedAt: -1 })
    .limit(10)
    .lean()

    const stats = {
      totalStudents,
      activeTests,
      pendingReviews,
      messagesUnread: 0,
      testsCreated,
      averageScore: Math.round(averageScoreData[0]?.avgPercentage || 0)
    }

    const formattedStudents = recentStudents.map(student => {
      const studentResults = studentTestResults.filter(result => result.userId.toString() === student._id.toString())
      return {
        id: student._id,
        name: student.name || 'Unknown',
        email: student.email || '',
        testsCompleted: studentResults.length,
        averageScore: studentResults.length > 0 
          ? Math.round(studentResults.reduce((sum, result) => sum + (result.percentage || 0), 0) / studentResults.length)
          : 0,
        lastActive: student.createdAt.toISOString().split('T')[0],
        status: 'active' as const
      }
    })

    const formattedTests = testOverviews.map(test => {
      const testResultsForTest = testResults.filter(result => result.testId.toString() === test._id.toString())
      return {
        id: test._id,
        title: test.title,
        category: test.category,
        studentsAttempted: testResultsForTest.length,
        averageScore: testResultsForTest.length > 0
          ? Math.round(testResultsForTest.reduce((sum, result) => sum + (result.percentage || 0), 0) / testResultsForTest.length)
          : 0,
        status: test.status,
        createdAt: test.createdAt.toISOString().split('T')[0]
      }
    })

    const formattedPendingReviews = pendingReviewsData.map(review => ({
      id: review._id,
      studentName: review.userId?.name || 'Unknown',
      testTitle: review.testId?.title || 'Unknown Test',
      submittedAt: review.submittedAt?.toISOString().split('T')[0] || '',
      type: 'manual_review' as const
    }))

    return NextResponse.json({
      stats,
      recentStudents: formattedStudents,
      testOverviews: formattedTests,
      pendingReviews: formattedPendingReviews
    })

  } catch (error) {
    console.error('Error fetching moderator dashboard data:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}