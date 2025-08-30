import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { connectToDatabase } from '@/lib/mongodb'
import { TestResult } from '@/models/TestResult'
import { Test } from '@/models/Test'

export async function POST(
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

    const { answers, timeSpent, startedAt } = await request.json()
    
    if (!answers || !Array.isArray(answers)) {
      return NextResponse.json(
        { error: 'Invalid answers format' },
        { status: 400 }
      )
    }

    await connectToDatabase()
    
    const testId = params.id
    const userId = session.user.id

    const test = await Test.findById(testId)
    
    if (!test) {
      return NextResponse.json(
        { error: 'Test not found' },
        { status: 404 }
      )
    }

    if (!test.isActive) {
      return NextResponse.json(
        { error: 'Test is not active' },
        { status: 400 }
      )
    }

    const existingResult = await TestResult.findOne({
      testId,
      userId,
      status: { $in: ['completed', 'passed', 'failed'] }
    })

    if (existingResult) {
      return NextResponse.json(
        { error: 'Test already completed' },
        { status: 400 }
      )
    }

    let totalScore = 0
    let maxScore = 0
    const processedAnswers = []

    for (const question of test.questions) {
      maxScore += question.points
      
      const userAnswer = answers.find(
        (answer: any) => answer.questionId === question._id.toString()
      )
      
      if (userAnswer) {
        let isCorrect = false
        let points = 0
        
        if (question.type === 'multiple-choice' || question.type === 'text') {
          isCorrect = userAnswer.answer === question.correctAnswer
          points = isCorrect ? question.points : 0
        } else if (question.type === 'multiple-select') {
          const userAnswerArray = Array.isArray(userAnswer.answer) ? userAnswer.answer : []
          const correctAnswerArray = Array.isArray(question.correctAnswer) ? question.correctAnswer : []
          
          isCorrect = userAnswerArray.length === correctAnswerArray.length &&
                     userAnswerArray.every((ans: string) => correctAnswerArray.includes(ans))
          
          if (isCorrect) {
            points = question.points
          } else {
            const correctCount = userAnswerArray.filter((ans: string) => correctAnswerArray.includes(ans)).length
            const incorrectCount = userAnswerArray.filter((ans: string) => !correctAnswerArray.includes(ans)).length
            points = Math.max(0, (correctCount - incorrectCount) * (question.points / correctAnswerArray.length))
          }
        } else if (question.type === 'essay') {
          points = question.points
          isCorrect = true
        }
        
        totalScore += points
        
        processedAnswers.push({
          questionId: question._id,
          answer: userAnswer.answer,
          isCorrect,
          points,
          timeSpent: userAnswer.timeSpent || 0
        })
      } else {
        processedAnswers.push({
          questionId: question._id,
          answer: null,
          isCorrect: false,
          points: 0,
          timeSpent: 0
        })
      }
    }

    const percentage = Math.round((totalScore / maxScore) * 100)
    const status = percentage >= test.passingScore ? 'passed' : 'failed'
    
    const testResult = new TestResult({
      testId,
      userId,
      answers: processedAnswers,
      totalScore,
      maxScore,
      percentage,
      timeSpent: timeSpent || 0,
      status,
      startedAt: startedAt || new Date(),
      completedAt: new Date(),
      passingScore: test.passingScore
    })

    await testResult.save()

    return NextResponse.json({
      success: true,
      result: {
        id: testResult._id,
        totalScore,
        maxScore,
        percentage,
        status,
        timeSpent: testResult.timeSpent
      }
    })

  } catch (error) {
    console.error('Error submitting test:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}