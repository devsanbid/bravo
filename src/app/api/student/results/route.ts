import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import dbConnect from '@/lib/mongodb'
import TestResult from '@/models/TestResult'
import Test from '@/models/Test'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    if (session.user.role !== 'student') {
      return NextResponse.json(
        { error: 'Access denied. Students only.' },
        { status: 403 }
      )
    }

    await dbConnect()
    
    const userId = session.user.id

    const testResults = await TestResult.find({
      userId,
      status: { $in: ['completed', 'passed', 'failed'] }
    }).sort({ completedAt: -1 })

    const resultsWithTestInfo = await Promise.all(
      testResults.map(async (result) => {
        const test = await Test.findById(result.testId).select('title category difficulty')
        
        return {
          id: result._id,
          testId: result.testId,
          testTitle: test?.title || 'Unknown Test',
          category: test?.category || 'Unknown',
          difficulty: test?.difficulty || 'Unknown',
          totalScore: result.totalScore,
          maxScore: result.maxScore,
          percentage: result.percentage,
          timeSpent: result.timeSpent,
          status: result.status,
          completedAt: result.completedAt,
          passingScore: result.passingScore,
          questionsCorrect: result.totalScore,
          totalQuestions: result.maxScore
        }
      })
    )

    return NextResponse.json({ results: resultsWithTestInfo })

  } catch (error) {
    console.error('Error fetching student results:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}