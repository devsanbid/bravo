import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const category = searchParams.get('category') || ''
    const status = searchParams.get('status') || ''
    const difficulty = searchParams.get('difficulty') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = (page - 1) * limit

    const where: any = {}
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } }
      ]
    }
    
    if (category) {
      where.category = category
    }
    
    if (status) {
      where.status = status
    }
    
    if (difficulty) {
      where.difficulty = difficulty
    }

    const [tests, totalCount] = await Promise.all([
      prisma.test.findMany({
        where,
        include: {
          questions: {
            select: { id: true }
          },
          submissions: {
            select: {
              id: true,
              score: true
            }
          },
          createdBy: {
            select: {
              name: true,
              email: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit
      }),
      prisma.test.count({ where })
    ])

    const testsWithStats = tests.map(test => {
      const submissionsCount = test.submissions.length
      const averageScore = submissionsCount > 0 
        ? Math.round(test.submissions.reduce((sum, sub) => sum + (sub.score || 0), 0) / submissionsCount)
        : 0

      return {
        id: test.id,
        title: test.title,
        description: test.description,
        category: test.category,
        difficulty: test.difficulty,
        timeLimit: test.timeLimit,
        status: test.status,
        questionsCount: test.questions.length,
        submissionsCount,
        averageScore,
        createdAt: test.createdAt.toISOString(),
        createdBy: test.createdBy
      }
    })

    const pagination = {
      page,
      limit,
      total: totalCount,
      pages: Math.ceil(totalCount / limit)
    }

    return NextResponse.json({
      tests: testsWithStats,
      pagination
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
    
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
    }

    const body = await request.json()
    const { title, description, category, difficulty, timeLimit, questions } = body

    if (!title || !description || !category || !difficulty || !timeLimit || !questions || questions.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const test = await prisma.test.create({
      data: {
        title,
        description,
        category,
        difficulty,
        timeLimit,
        status: 'draft',
        createdById: session.user.id,
        questions: {
          create: questions.map((q: any, index: number) => ({
            question: q.question,
            type: q.type,
            options: q.options || [],
            correctAnswer: q.correctAnswer,
            explanation: q.explanation || '',
            points: q.points || 1,
            order: index + 1
          }))
        }
      },
      include: {
        questions: true,
        createdBy: {
          select: {
            name: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Test created successfully',
      test: {
        id: test.id,
        title: test.title,
        description: test.description,
        category: test.category,
        difficulty: test.difficulty,
        timeLimit: test.timeLimit,
        status: test.status,
        questionsCount: test.questions.length,
        createdAt: test.createdAt.toISOString(),
        createdBy: test.createdBy
      }
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating test:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}