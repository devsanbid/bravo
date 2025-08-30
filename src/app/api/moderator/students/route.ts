import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { dbConnect } from '@/lib/mongodb'
import { User } from '@/models/User'
import { TestResult } from '@/models/TestResult'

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
    const search = searchParams.get('search')
    const status = searchParams.get('status')

    const filter: any = {
      role: 'student'
    }
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ]
    }

    const [students, totalCount] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      
      User.countDocuments(filter)
    ])

    const studentIds = students.map(student => student._id)
    const testResults = await TestResult.find({
      userId: { $in: studentIds },
      status: 'completed'
    })
      .populate('testId', 'title category')
      .sort({ submittedAt: -1 })
      .lean()

    const formattedStudents = students.map(student => {
      const studentTestResults = testResults.filter(r => r.userId.toString() === student._id.toString())
      const averageScore = studentTestResults.length > 0
        ? Math.round(studentTestResults.reduce((sum, result) => sum + (result.percentage || 0), 0) / studentTestResults.length)
        : 0
      
      const lastTestDate = studentTestResults.length > 0
        ? studentTestResults[0].submittedAt
        : student.createdAt

      return {
        id: student._id,
        name: student.name || 'Unknown',
        email: student.email || '',
        testsCompleted: studentTestResults.length,
        averageScore,
        lastActive: lastTestDate?.toISOString().split('T')[0] || '',
        status: 'active' as const,
        joinedAt: student.createdAt.toISOString().split('T')[0],
        recentTests: studentTestResults.slice(0, 3).map(result => ({
          id: result._id,
          title: result.testId?.title || 'Unknown Test',
          category: result.testId?.category || 'Unknown',
          score: result.percentage || 0,
          completedAt: result.submittedAt?.toISOString().split('T')[0] || ''
        }))
      }
    })

    return NextResponse.json({
      students: formattedStudents,
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    })

  } catch (error) {
    console.error('Error fetching students:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}