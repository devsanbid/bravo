import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import dbConnect from '@/lib/mongodb'
import Test from '@/models/Test'
import TestResult from '@/models/TestResult'
import Question from '@/models/Question'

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

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const category = searchParams.get('category')
    const status = searchParams.get('status')
    const search = searchParams.get('search')

    const filter: any = {}
    
    if (category) {
      filter.category = category
    }
    
    if (status) {
      filter.status = status
    }
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ]
    }

    const [tests, totalCount] = await Promise.all([
      Test.find(filter)
        .populate('createdBy', 'name')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      
      Test.countDocuments(filter)
    ])

    const testIds = tests.map(test => test._id)
    const [questions, testResults] = await Promise.all([
      Question.find({ testId: { $in: testIds } }, { testId: 1, type: 1 }).lean(),
      TestResult.find({ testId: { $in: testIds } }, { testId: 1, percentage: 1, status: 1 }).lean()
    ])

    const formattedTests = tests.map(test => {
      const testQuestions = questions.filter(q => q.testId.toString() === test._id.toString())
      const testResultsForTest = testResults.filter(r => r.testId.toString() === test._id.toString())
      const completedResults = testResultsForTest.filter(r => r.status === 'completed')
      
      return {
        id: test._id,
        title: test.title,
        description: test.description,
        category: test.category,
        difficulty: test.difficulty,
        timeLimit: test.timeLimit,
        status: test.status,
        questionCount: testQuestions.length,
        studentsAttempted: completedResults.length,
        averageScore: completedResults.length > 0
          ? Math.round(completedResults.reduce((sum, result) => sum + (result.percentage || 0), 0) / completedResults.length)
          : 0,
        createdBy: test.createdBy?.name || 'Unknown',
        createdAt: test.createdAt.toISOString()
      }
    })

    return NextResponse.json({
      tests: formattedTests,
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    })

  } catch (error) {
    console.error('Error fetching tests:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'moderator') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await dbConnect()

    const body = await request.json()
    const { title, description, category, difficulty, timeLimit, questions } = body

    if (!title || !category || !difficulty || !questions || questions.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const test = new Test({
      title,
      description: description || '',
      category,
      difficulty,
      timeLimit: timeLimit || 60,
      status: 'draft',
      createdBy: session.user.id
    })

    await test.save()

    const questionDocs = questions.map((question: any, index: number) => new Question({
      testId: test._id,
      question: question.question,
      type: question.type,
      options: question.options || [],
      correctAnswer: question.correctAnswer || '',
      points: question.points || 1,
      explanation: question.explanation || '',
      order: index + 1
    }))

    await Question.insertMany(questionDocs)

    return NextResponse.json({
      message: 'Test created successfully',
      test: {
        id: test._id,
        title: test.title,
        description: test.description,
        category: test.category,
        difficulty: test.difficulty,
        timeLimit: test.timeLimit,
        status: test.status,
        questionCount: questionDocs.length
      }
    }, { status: 201 })

  } catch (error) {
    console.error('Error creating test:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )

}