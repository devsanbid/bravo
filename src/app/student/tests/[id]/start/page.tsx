'use client'

import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  Flag,
  AlertTriangle,
  CheckCircle,
  Circle,
  Play,
  Pause,
  RotateCcw,
  Send
} from 'lucide-react'
import { toast } from 'sonner'

interface Question {
  id: string
  type: 'multiple-choice' | 'multiple-select' | 'text' | 'essay'
  question: string
  options?: string[]
  correctAnswer?: string | string[]
  points: number
  explanation?: string
  audioUrl?: string
  imageUrl?: string
}

interface TestData {
  id: string
  title: string
  description: string
  duration: number
  totalQuestions: number
  passingScore: number
  questions: Question[]
}

interface Answer {
  questionId: string
  answer: string | string[]
  timeSpent: number
}

export default function TestPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const testId = params.id as string

  const [test, setTest] = useState<TestData | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [isTestStarted, setIsTestStarted] = useState(false)
  const [isTestPaused, setIsTestPaused] = useState(false)
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<number>>(new Set())
  const [questionStartTime, setQuestionStartTime] = useState(Date.now())
  const [showSubmitDialog, setShowSubmitDialog] = useState(false)
  const [testStartedAt, setTestStartedAt] = useState<Date | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/auth/login')
      return
    }
    if (session.user.role !== 'student') {
      router.push('/auth/login')
      return
    }

    const fetchTest = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/tests/${testId}`)
        
        if (!response.ok) {
          throw new Error('Failed to fetch test data')
        }
        
        const data = await response.json()
        setTest(data.test)
        setTimeRemaining(data.test.duration * 60)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
        toast.error('Failed to load test')
      } finally {
        setLoading(false)
      }
    }

    fetchTest()
  }, [session, status, router, testId])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isTestStarted && !isTestPaused && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleSubmitTest()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isTestStarted, isTestPaused, timeRemaining])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  const startTest = () => {
    const now = new Date()
    setIsTestStarted(true)
    setTestStartedAt(now)
    setQuestionStartTime(Date.now())
    toast.success('Test started! Good luck!')
  }

  const pauseTest = () => {
    setIsTestPaused(!isTestPaused)
    if (!isTestPaused) {
      toast.info('Test paused')
    } else {
      toast.info('Test resumed')
      setQuestionStartTime(Date.now())
    }
  }

  const saveAnswer = useCallback((questionId: string, answer: string | string[]) => {
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000)
    setAnswers(prev => {
      const existing = prev.find(a => a.questionId === questionId)
      if (existing) {
        return prev.map(a => 
          a.questionId === questionId 
            ? { ...a, answer, timeSpent: a.timeSpent + timeSpent }
            : a
        )
      }
      return [...prev, { questionId, answer, timeSpent }]
    })
  }, [questionStartTime])

  const navigateToQuestion = (index: number) => {
    if (test && index >= 0 && index < test.questions.length) {
      const currentQuestion = test.questions[currentQuestionIndex]
      const currentAnswer = answers.find(a => a.questionId === currentQuestion.id)
      if (currentAnswer) {
        saveAnswer(currentQuestion.id, currentAnswer.answer)
      }
      setCurrentQuestionIndex(index)
      setQuestionStartTime(Date.now())
    }
  }

  const toggleFlag = (questionIndex: number) => {
    setFlaggedQuestions(prev => {
      const newSet = new Set(prev)
      if (newSet.has(questionIndex)) {
        newSet.delete(questionIndex)
      } else {
        newSet.add(questionIndex)
      }
      return newSet
    })
  }

  const handleSubmitTest = async () => {
    if (test) {
      const currentQuestion = test.questions[currentQuestionIndex]
      const currentAnswer = answers.find(a => a.questionId === currentQuestion.id)
      if (currentAnswer) {
        saveAnswer(currentQuestion.id, currentAnswer.answer)
      }
    }
    
    setSubmitting(true)
    try {
      const response = await fetch(`/api/tests/${testId}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
           answers,
           timeSpent: (test!.duration * 60) - timeRemaining,
           startedAt: testStartedAt
         })
      })
      
      if (!response.ok) {
        throw new Error('Failed to submit test')
      }
      
      toast.success('Test submitted successfully!')
      router.push(`/student/tests/${testId}/results`)
    } catch (err) {
      toast.error('Failed to submit test. Please try again.')
      setShowSubmitDialog(false)
    } finally {
      setSubmitting(false)
    }
  }

  const getAnsweredCount = () => {
    return answers.length
  }

  const getFlaggedCount = () => {
    return flaggedQuestions.size
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-orange-500"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Error Loading Test</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={() => router.push('/student/tests')} className="w-full">
              Back to Tests
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!session || session.user.role !== 'student' || !test) {
    return null
  }

  const currentQuestion = test.questions[currentQuestionIndex]
  const currentAnswer = answers.find(a => a.questionId === currentQuestion.id)

  if (!isTestStarted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">{test.title}</CardTitle>
            <p className="text-gray-600">{test.description}</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{test.duration}</div>
                <div className="text-sm text-blue-800">Minutes</div>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{test.totalQuestions}</div>
                <div className="text-sm text-green-800">Questions</div>
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-semibold">Test Instructions:</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>• You have {test.duration} minutes to complete all {test.totalQuestions} questions</li>
                <li>• You can navigate between questions and change your answers</li>
                <li>• Flag questions you want to review later</li>
                <li>• The test will auto-submit when time runs out</li>
                <li>• You need {test.passingScore}% to pass this test</li>
                <li>• Make sure you have a stable internet connection</li>
              </ul>
            </div>

            <div className="flex justify-center">
              <Button onClick={startTest} size="lg" className="px-8">
                <Play className="h-5 w-5 mr-2" />
                Start Test
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-xl font-bold text-gray-900">{test.title}</h1>
              <p className="text-sm text-gray-600">Question {currentQuestionIndex + 1} of {test.totalQuestions}</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg ${
                timeRemaining < 300 ? 'bg-red-100 text-red-800' : 
                timeRemaining < 900 ? 'bg-yellow-100 text-yellow-800' : 
                'bg-green-100 text-green-800'
              }`}>
                <Clock className="h-4 w-4" />
                <span className="font-mono font-bold">{formatTime(timeRemaining)}</span>
              </div>
              
              <Button variant="outline" onClick={pauseTest}>
                {isTestPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </Button>
              
              <Button onClick={() => setShowSubmitDialog(true)}>
                <Send className="h-4 w-4 mr-2" />
                Submit
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <Badge variant="outline">Question {currentQuestionIndex + 1}</Badge>
                      <Badge>{currentQuestion.points} point{currentQuestion.points > 1 ? 's' : ''}</Badge>
                      {flaggedQuestions.has(currentQuestionIndex) && (
                        <Badge variant="destructive">
                          <Flag className="h-3 w-3 mr-1" />
                          Flagged
                        </Badge>
                      )}
                    </div>
                    <h3 className="text-lg font-medium">{currentQuestion.question}</h3>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleFlag(currentQuestionIndex)}
                    className={flaggedQuestions.has(currentQuestionIndex) ? 'text-red-600' : ''}
                  >
                    <Flag className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {currentQuestion.type === 'multiple-choice' && (
                    <RadioGroup
                      value={currentAnswer?.answer as string || ''}
                      onValueChange={(value) => saveAnswer(currentQuestion.id, value)}
                    >
                      {currentQuestion.options?.map((option, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <RadioGroupItem value={option} id={`option-${index}`} />
                          <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                            {option}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  )}

                  {currentQuestion.type === 'multiple-select' && (
                    <div className="space-y-3">
                      {currentQuestion.options?.map((option, index) => {
                        const selectedOptions = (currentAnswer?.answer as string[]) || []
                        return (
                          <div key={index} className="flex items-center space-x-2">
                            <Checkbox
                              id={`option-${index}`}
                              checked={selectedOptions.includes(option)}
                              onCheckedChange={(checked) => {
                                const newSelection = checked
                                  ? [...selectedOptions, option]
                                  : selectedOptions.filter(o => o !== option)
                                saveAnswer(currentQuestion.id, newSelection)
                              }}
                            />
                            <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                              {option}
                            </Label>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {(currentQuestion.type === 'text' || currentQuestion.type === 'essay') && (
                    <Textarea
                      placeholder={currentQuestion.type === 'essay' ? 'Write your essay here...' : 'Enter your answer...'}
                      value={currentAnswer?.answer as string || ''}
                      onChange={(e) => saveAnswer(currentQuestion.id, e.target.value)}
                      rows={currentQuestion.type === 'essay' ? 10 : 3}
                      className="w-full"
                    />
                  )}
                </div>

                <div className="flex justify-between items-center mt-6 pt-6 border-t">
                  <Button
                    variant="outline"
                    onClick={() => navigateToQuestion(currentQuestionIndex - 1)}
                    disabled={currentQuestionIndex === 0}
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Previous
                  </Button>
                  
                  <div className="text-sm text-gray-600">
                    Progress: {currentQuestionIndex + 1} / {test.totalQuestions}
                  </div>
                  
                  <Button
                    onClick={() => navigateToQuestion(currentQuestionIndex + 1)}
                    disabled={currentQuestionIndex === test.totalQuestions - 1}
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Test Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Answered</span>
                      <span>{getAnsweredCount()}/{test.totalQuestions}</span>
                    </div>
                    <Progress value={(getAnsweredCount() / test.totalQuestions) * 100} />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="text-lg font-bold text-blue-600">{getAnsweredCount()}</div>
                      <div className="text-xs text-blue-800">Answered</div>
                    </div>
                    <div className="p-3 bg-yellow-50 rounded-lg">
                      <div className="text-lg font-bold text-yellow-600">{getFlaggedCount()}</div>
                      <div className="text-xs text-yellow-800">Flagged</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Question Navigator</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-2">
                  {test.questions.map((_, index) => {
                    const isAnswered = answers.some(a => a.questionId === test.questions[index].id)
                    const isFlagged = flaggedQuestions.has(index)
                    const isCurrent = index === currentQuestionIndex
                    
                    return (
                      <Button
                        key={index}
                        variant={isCurrent ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => navigateToQuestion(index)}
                        className={`relative ${
                          isFlagged ? 'border-red-500' : ''
                        } ${
                          isAnswered ? 'bg-green-50 border-green-500' : ''
                        }`}
                      >
                        {index + 1}
                        {isAnswered && (
                          <CheckCircle className="absolute -top-1 -right-1 h-3 w-3 text-green-600" />
                        )}
                        {isFlagged && (
                          <Flag className="absolute -top-1 -left-1 h-3 w-3 text-red-600" />
                        )}
                      </Button>
                    )
                  })}
                </div>
                
                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    <span>Answered</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Flag className="h-3 w-3 text-red-600" />
                    <span>Flagged</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Circle className="h-3 w-3 text-gray-400" />
                    <span>Not answered</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {showSubmitDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertTriangle className="h-5 w-5 mr-2 text-yellow-600" />
                Submit Test
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p>Are you sure you want to submit your test? You cannot change your answers after submission.</p>
                
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="text-lg font-bold text-blue-600">{getAnsweredCount()}</div>
                    <div className="text-xs text-blue-800">Answered</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-lg font-bold text-gray-600">{test.totalQuestions - getAnsweredCount()}</div>
                    <div className="text-xs text-gray-800">Unanswered</div>
                  </div>
                </div>
                
                <div className="flex space-x-3">
                  <Button variant="outline" onClick={() => setShowSubmitDialog(false)} className="flex-1">
                    Cancel
                  </Button>
                  <Button onClick={handleSubmitTest} className="flex-1" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Test'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}