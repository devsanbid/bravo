import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectToDatabase } from '@/lib/mongodb'
import { TestResult } from '@/models/TestResult'
import { Test } from '@/models/Test'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    await connectToDatabase()
    
    const testId = params.id
    const userId = session.user.id

    const testResult = await TestResult.findOne({
      testId,
      userId,
      status: { $in: ['completed', 'passed', 'failed'] }
    }).sort({ completedAt: -1 })

    if (!testResult) {
      return NextResponse.json(
        { error: 'Test result not found' },
        { status: 404 }
      )
    }

    const test = await Test.findById(testId).select('title questions')
    
    if (!test) {
      return NextResponse.json(
        { error: 'Test not found' },
        { status: 404 }
      )
    }

    const detailedQuestions = test.questions.map((question: any) => {
      const userAnswer = testResult.answers.find(
        (answer: any) => answer.questionId === question._id.toString()
      )
      
      return {
        id: question._id,
        type: question.type,
        question: question.question,
        options: question.options,
        correctAnswer: question.correctAnswer,
        points: question.points,
        explanation: question.explanation,
        userAnswer: userAnswer?.answer || null,
        isCorrect: userAnswer?.isCorrect || false,
        pointsEarned: userAnswer?.points || 0,
        timeSpent: userAnswer?.timeSpent || 0
      }
    })

    const resultData = {
      id: testResult._id,
      testId: testResult.testId,
      testTitle: test.title,
      userId: testResult.userId,
      answers: testResult.answers,
      totalScore: testResult.totalScore,
      maxScore: testResult.maxScore,
      percentage: testResult.percentage,
      timeSpent: testResult.timeSpent,
      status: testResult.status,
      startedAt: testResult.startedAt,
      completedAt: testResult.completedAt,
      passingScore: testResult.passingScore
    }

    return NextResponse.json({
      result: resultData,
      questions: detailedQuestions
    })

  } catch (error) {
    console.error('Error fetching test results:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}