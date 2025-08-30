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
    
    if (!session || session.user.role !== 'student') {
      return NextResponse.json(
        { error: 'Unauthorized access' },
        { status: 401 }
      )
    }

    await dbConnect()
    
    const userId = session.user.id
    
    const [totalTests, completedResults, allResults, totalStudents] = await Promise.all([
      Test.countDocuments({ isActive: true }),
      TestResult.countDocuments({ userId }),
      TestResult.find({ userId }).select('scores totalScore timeSpent completedAt').lean(),
      User.countDocuments({ role: 'student' })
    ])
    
    const averageScore = allResults.length > 0 
      ? Math.round(allResults.reduce((sum, result) => sum + (result.totalScore || 0), 0) / allResults.length)
      : 0
    
    const totalStudyHours = Math.round(
      allResults.reduce((sum, result) => sum + (result.timeSpent || 0), 0) / 60
    )
    
    const userRanking = await TestResult.aggregate([
      {
        $group: {
          _id: '$userId',
          avgScore: { $avg: '$totalScore' },
          testCount: { $sum: 1 }
        }
      },
      {
        $match: {
          testCount: { $gte: 1 }
        }
      },
      {
        $sort: { avgScore: -1 }
      }
    ])
    
    const userRank = userRanking.findIndex(user => user._id.toString() === userId) + 1
    
    const recentTests = await TestResult.find({ userId })
      .populate('testId', 'title')
      .sort({ completedAt: -1 })
      .limit(5)
      .lean()
    
    const availableTests = await Test.find({ 
      isActive: true,
      _id: { $nin: allResults.map(r => r.testId) }
    })
    .select('title type description duration')
    .limit(5)
    .lean()
    
    return NextResponse.json({
      success: true,
      stats: {
        totalTests,
        completedTests: completedResults,
        averageScore,
        studyHours: totalStudyHours,
        rank: userRank || totalStudents,
        totalStudents
      },
      recentTests: recentTests.map(test => ({
        id: test._id.toString(),
        title: test.testId?.title || 'Unknown Test',
        score: test.totalScore || 0,
        totalQuestions: test.answers ? Object.keys(test.answers).length : 0,
        completedAt: test.completedAt?.toISOString().split('T')[0] || '',
        status: 'completed'
      })),
      upcomingTests: availableTests.map(test => ({
        id: test._id.toString(),
        title: test.title,
        category: test.type || 'General',
        duration: test.duration || 60,
        totalQuestions: 40,
        difficulty: 'intermediate'
      }))
    })
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}