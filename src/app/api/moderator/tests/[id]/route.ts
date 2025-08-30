import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { dbConnect } from '@/lib/mongodb'
import { Test } from '@/models/Test'
import { Question } from '@/models/Question'
import { TestResult } from '@/models/TestResult'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'moderator') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await dbConnect()

    const [test, questions, submissions] = await Promise.all([
      Test.findById(params.id)
        .populate('createdBy', 'name email')
        .lean(),
      Question.find({ testId: params.id })
        .sort({ order: 1 })
        .lean(),
      TestResult.find({ testId: params.id })
        .populate('userId', 'name email')
        .sort({ completedAt: -1 })
        .limit(10)
        .lean()
    ])

    if (!test) {
      return NextResponse.json(
        { error: 'Test not found' },
        { status: 404 }
      )
    }

    const totalAttempts = submissions.length
    const completedSubmissions = submissions.filter(s => s.completedAt)
    const averageScore = completedSubmissions.length > 0 
      ? Math.round(completedSubmissions.reduce((sum, s) => sum + (s.percentage || 0), 0) / completedSubmissions.length)
      : 0
    const passRate = completedSubmissions.length > 0
      ? Math.round((completedSubmissions.filter(s => (s.percentage || 0) >= 60).length / completedSubmissions.length) * 100)
      : 0
    const completionRate = totalAttempts > 0
      ? Math.round((completedSubmissions.length / totalAttempts) * 100)
      : 0

    const recentSubmissions = completedSubmissions.slice(0, 5).map(submission => ({
      id: submission._id,
      studentName: submission.userId?.name || 'Unknown',
      studentEmail: submission.userId?.email || '',
      score: submission.percentage || 0,
      completedAt: submission.completedAt?.toISOString() || '',
      timeSpent: submission.timeSpent || 0
    }))

    const testDetails = {
      id: test._id,
      title: test.title,
      description: test.description,
      category: test.category,
      difficulty: test.difficulty,
      timeLimit: test.timeLimit,
      status: test.status,
      createdAt: test.createdAt.toISOString(),
      updatedAt: test.updatedAt.toISOString(),
      createdBy: test.createdBy,
      questions: questions.map(q => ({
        id: q._id,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation
      })),
      stats: {
        totalAttempts,
        averageScore,
        passRate,
        completionRate
      },
      recentSubmissions
    }

    return NextResponse.json(testDetails)
  } catch (error) {
    console.error('Error fetching test details:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const { status, title, description, category, difficulty, timeLimit } = body

    const test = await Test.findById(params.id)

    if (!test) {
      return NextResponse.json(
        { error: 'Test not found' },
        { status: 404 }
      )
    }

    const updateData: any = {
      updatedAt: new Date()
    }

    if (status !== undefined) updateData.status = status
    if (title !== undefined) updateData.title = title
    if (description !== undefined) updateData.description = description
    if (category !== undefined) updateData.category = category
    if (difficulty !== undefined) updateData.difficulty = difficulty
    if (timeLimit !== undefined) updateData.timeLimit = timeLimit

    const updatedTest = await Test.findByIdAndUpdate(
      params.id,
      updateData,
      { new: true }
    ).populate('createdBy', 'name email').lean()

    return NextResponse.json({
      id: updatedTest._id,
      title: updatedTest.title,
      description: updatedTest.description,
      category: updatedTest.category,
      difficulty: updatedTest.difficulty,
      timeLimit: updatedTest.timeLimit,
      status: updatedTest.status,
      createdAt: updatedTest.createdAt.toISOString(),
      updatedAt: updatedTest.updatedAt.toISOString(),
      createdBy: updatedTest.createdBy
    })
  } catch (error) {
    console.error('Error updating test:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'moderator') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await dbConnect()

    const test = await Test.findById(params.id)

    if (!test) {
      return NextResponse.json(
        { error: 'Test not found' },
        { status: 404 }
      )
    }

    const submissionCount = await TestResult.countDocuments({ testId: params.id })

    if (submissionCount > 0) {
      return NextResponse.json(
        { error: 'Cannot delete test with existing submissions' },
        { status: 400 }
      )
    }

    await Promise.all([
      Question.deleteMany({ testId: params.id }),
      Test.findByIdAndDelete(params.id)
    ])

    return NextResponse.json({ message: 'Test deleted successfully' })
  } catch (error) {
    console.error('Error deleting test:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}