import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import dbConnect from '@/lib/mongodb'
import Test from '@/models/Test'
import Question from '@/models/Question'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const { id } = params

    if (!id) {
      return NextResponse.json(
        { error: 'Test ID is required' },
        { status: 400 }
      )
    }

    await dbConnect()

    const test = await Test.findById(id)
      .populate('createdBy', 'name')
      .lean()

    if (!test) {
      return NextResponse.json(
        { error: 'Test not found' },
        { status: 404 }
      )
    }

    if (!test.isActive) {
      return NextResponse.json(
        { error: 'Test is not available' },
        { status: 403 }
      )
    }

    const questions = await Question.find({ testId: id })
      .sort({ order: 1 })
      .lean()

    return NextResponse.json({
      success: true,
      test: {
        ...test,
        _id: test._id.toString(),
        createdBy: test.createdBy.toString(),
        createdAt: test.createdAt.toISOString(),
        updatedAt: test.updatedAt.toISOString()
      },
      questions: questions.map(question => ({
        ...question,
        _id: question._id.toString(),
        testId: question.testId.toString(),
        createdAt: question.createdAt.toISOString(),
        updatedAt: question.updatedAt.toISOString()
      }))
    })
  } catch (error) {
    console.error('Error fetching test:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || (session.user.role !== 'moderator' && session.user.role !== 'admin')) {
      return NextResponse.json(
        { error: 'Unauthorized access' },
        { status: 401 }
      )
    }

    const { id } = params
    const updateData = await request.json()

    await dbConnect()

    const test = await Test.findById(id)
    if (!test) {
      return NextResponse.json(
        { error: 'Test not found' },
        { status: 404 }
      )
    }

    if (test.createdBy.toString() !== session.user.id && session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'You can only edit your own tests' },
        { status: 403 }
      )
    }

    const updatedTest = await Test.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )

    return NextResponse.json({
      success: true,
      message: 'Test updated successfully',
      test: {
        ...updatedTest.toObject(),
        _id: updatedTest._id.toString(),
        createdBy: updatedTest.createdBy.toString()
      }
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
    
    if (!session || (session.user.role !== 'moderator' && session.user.role !== 'admin')) {
      return NextResponse.json(
        { error: 'Unauthorized access' },
        { status: 401 }
      )
    }

    const { id } = params

    await dbConnect()

    const test = await Test.findById(id)
    if (!test) {
      return NextResponse.json(
        { error: 'Test not found' },
        { status: 404 }
      )
    }

    if (test.createdBy.toString() !== session.user.id && session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'You can only delete your own tests' },
        { status: 403 }
      )
    }

    await Test.findByIdAndUpdate(id, { isActive: false })

    return NextResponse.json({
      success: true,
      message: 'Test deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting test:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}