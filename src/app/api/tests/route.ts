import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import dbConnect from '@/lib/mongodb'
import Test from '@/models/Test'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    await dbConnect()
    
    const tests = await Test.find({ isActive: true })
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .lean()
    
    return NextResponse.json({
      success: true,
      tests: tests.map(test => ({
        ...test,
        _id: test._id.toString(),
        createdBy: test.createdBy.toString(),
        createdAt: test.createdAt.toISOString(),
        updatedAt: test.updatedAt.toISOString()
      }))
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
    
    if (!session || (session.user.role !== 'moderator' && session.user.role !== 'admin')) {
      return NextResponse.json(
        { error: 'Unauthorized access' },
        { status: 401 }
      )
    }

    const { title, description, category, difficulty, duration, totalQuestions, passingScore } = await request.json()

    if (!title || !description || !category || !difficulty || !duration || !totalQuestions || !passingScore) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    await dbConnect()

    const newTest = new Test({
      title,
      description,
      category,
      difficulty,
      duration,
      totalQuestions,
      passingScore,
      createdBy: session.user.id,
      isActive: true
    })

    await newTest.save()

    return NextResponse.json(
      {
        success: true,
        message: 'Test created successfully',
        test: {
          ...newTest.toObject(),
          _id: newTest._id.toString(),
          createdBy: newTest.createdBy.toString()
        }
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating test:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}