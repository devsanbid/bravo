'use client'

import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  CheckCircle, 
  XCircle, 
  Clock,
  Target,
  TrendingUp,
  Award,
  RotateCcw,
  Home,
  Share2,
  Download,
  Eye,
  BookOpen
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
}

interface Answer {
  questionId: string
  answer: string | string[]
  isCorrect: boolean
  points: number
  timeSpent: number
}

interface TestResult {
  id: string
  testId: string
  testTitle: string
  userId: string
  answers: Answer[]
  totalScore: number
  maxScore: number
  percentage: number
  timeSpent: number
  status: 'completed' | 'passed' | 'failed'
  startedAt: string
  completedAt: string
  passingScore: number
}

interface DetailedQuestion extends Question {
  userAnswer?: string | string[]
  isCorrect: boolean
  pointsEarned: number
  timeSpent: number
}

export default function TestResultsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const testId = params.id as string

  const [result, setResult] = useState<TestResult | null>(null)
  const [questions, setQuestions] = useState<DetailedQuestion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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

    const fetchTestResults = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const response = await fetch(`/api/tests/${testId}/results`)
        
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Test results not found. Please complete the test first.')
          }
          throw new Error('Failed to load test results')
        }
        
        const data = await response.json()
        setResult(data.result)
        setQuestions(data.questions)
      } catch (error) {
        console.error('Error fetching test results:', error)
        setError(error instanceof Error ? error.message : 'Failed to load test results')
      } finally {
        setLoading(false)
      }
    }

    fetchTestResults()
  }, [session, status, router, testId])

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  const getPerformanceColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600'
    if (percentage >= 80) return 'text-blue-600'
    if (percentage >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getPerformanceMessage = (percentage: number, passingScore: number) => {
    if (percentage >= passingScore) {
      if (percentage >= 90) return 'Excellent performance!'
      if (percentage >= 80) return 'Great job!'
      return 'Well done!'
    }
    return 'Keep practicing!'
  }

  const shareResults = () => {
    if (navigator.share) {
      navigator.share({
        title: `My ${result?.testTitle} Results`,
        text: `I scored ${result?.percentage}% on ${result?.testTitle}!`,
        url: window.location.href
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Results link copied to clipboard!')
    }
  }

  const downloadCertificate = () => {
    toast.success('Certificate download started!')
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
            <CardTitle className="text-red-600">Error Loading Results</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">{error}</p>
            <div className="flex space-x-2">
              <Button onClick={() => router.push('/student/tests')} className="flex-1">
                Back to Tests
              </Button>
              <Button onClick={() => window.location.reload()} variant="outline" className="flex-1">
                <RotateCcw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!session || session.user.role !== 'student' || !result) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Test Results</h1>
              <p className="text-gray-600">{result.testTitle}</p>
            </div>
            
            <div className="flex space-x-3">
              <Button variant="outline" onClick={shareResults}>
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
              {result.status === 'passed' && (
                <Button variant="outline" onClick={downloadCertificate}>
                  <Download className="h-4 w-4 mr-2" />
                  Certificate
                </Button>
              )}
              <Link href="/student/dashboard">
                <Button>
                  <Home className="h-4 w-4 mr-2" />
                  Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="text-center">
                <div className="flex justify-center mb-4">
                  {result.status === 'passed' ? (
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-10 w-10 text-green-600" />
                    </div>
                  ) : (
                    <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
                      <XCircle className="h-10 w-10 text-red-600" />
                    </div>
                  )}
                </div>
                <CardTitle className="text-3xl">
                  <span className={getPerformanceColor(result.percentage)}>
                    {result.percentage}%
                  </span>
                </CardTitle>
                <p className="text-lg text-gray-600">
                  {getPerformanceMessage(result.percentage, result.passingScore)}
                </p>
                <Badge 
                  variant={result.status === 'passed' ? 'default' : 'destructive'}
                  className="mt-2"
                >
                  {result.status === 'passed' ? 'PASSED' : 'FAILED'}
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <Target className="h-6 w-6 mx-auto mb-2 text-blue-600" />
                    <div className="text-2xl font-bold text-blue-600">{result.totalScore}</div>
                    <div className="text-sm text-blue-800">Score</div>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <Award className="h-6 w-6 mx-auto mb-2 text-green-600" />
                    <div className="text-2xl font-bold text-green-600">{result.maxScore}</div>
                    <div className="text-sm text-green-800">Max Score</div>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <Clock className="h-6 w-6 mx-auto mb-2 text-purple-600" />
                    <div className="text-2xl font-bold text-purple-600">{formatTime(result.timeSpent)}</div>
                    <div className="text-sm text-purple-800">Time Spent</div>
                  </div>
                  <div className="p-4 bg-orange-50 rounded-lg">
                    <TrendingUp className="h-6 w-6 mx-auto mb-2 text-orange-600" />
                    <div className="text-2xl font-bold text-orange-600">{result.passingScore}%</div>
                    <div className="text-sm text-orange-800">Pass Mark</div>
                  </div>
                </div>
                
                <div className="mt-6">
                  <div className="flex justify-between text-sm mb-2">
                    <span>Your Score</span>
                    <span>{result.totalScore}/{result.maxScore}</span>
                  </div>
                  <Progress value={result.percentage} className="h-3" />
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="questions">Question Review</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Performance Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-sm text-gray-600">Correct Answers</div>
                          <div className="text-2xl font-bold text-green-600">
                            {result.answers.filter(a => a.isCorrect).length}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-600">Incorrect Answers</div>
                          <div className="text-2xl font-bold text-red-600">
                            {result.answers.filter(a => !a.isCorrect).length}
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <div className="text-sm text-gray-600 mb-2">Answer Distribution</div>
                        <div className="flex h-4 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="bg-green-500" 
                            style={{ 
                              width: `${(result.answers.filter(a => a.isCorrect).length / result.answers.length) * 100}%` 
                            }}
                          ></div>
                          <div 
                            className="bg-red-500" 
                            style={{ 
                              width: `${(result.answers.filter(a => !a.isCorrect).length / result.answers.length) * 100}%` 
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Test Information</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Started:</span>
                        <div className="font-medium">
                          {new Date(result.startedAt).toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">Completed:</span>
                        <div className="font-medium">
                          {new Date(result.completedAt).toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">Total Questions:</span>
                        <div className="font-medium">{result.answers.length}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Average Time per Question:</span>
                        <div className="font-medium">
                          {formatTime(Math.floor(result.timeSpent / result.answers.length))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="questions" className="space-y-4">
                {questions.map((question, index) => (
                  <Card key={question.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <Badge variant="outline">Question {index + 1}</Badge>
                            <Badge>{question.points} point{question.points > 1 ? 's' : ''}</Badge>
                            {question.isCorrect ? (
                              <Badge className="bg-green-100 text-green-800">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Correct
                              </Badge>
                            ) : (
                              <Badge variant="destructive">
                                <XCircle className="h-3 w-3 mr-1" />
                                Incorrect
                              </Badge>
                            )}
                          </div>
                          <h3 className="font-medium">{question.question}</h3>
                        </div>
                        <div className="text-sm text-gray-600">
                          {formatTime(question.timeSpent)}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {question.type === 'multiple-choice' && (
                          <div className="space-y-2">
                            {question.options?.map((option, optionIndex) => {
                              const isUserAnswer = question.userAnswer === option
                              const isCorrectAnswer = question.correctAnswer === option
                              
                              return (
                                <div 
                                  key={optionIndex} 
                                  className={`p-3 rounded-lg border ${
                                    isCorrectAnswer ? 'bg-green-50 border-green-200' :
                                    isUserAnswer && !isCorrectAnswer ? 'bg-red-50 border-red-200' :
                                    'bg-gray-50 border-gray-200'
                                  }`}
                                >
                                  <div className="flex items-center space-x-2">
                                    {isCorrectAnswer && <CheckCircle className="h-4 w-4 text-green-600" />}
                                    {isUserAnswer && !isCorrectAnswer && <XCircle className="h-4 w-4 text-red-600" />}
                                    <span>{option}</span>
                                    {isUserAnswer && <Badge variant="outline" className="ml-auto">Your Answer</Badge>}
                                    {isCorrectAnswer && <Badge className="bg-green-100 text-green-800 ml-auto">Correct</Badge>}
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        )}
                        
                        {question.type === 'multiple-select' && (
                          <div className="space-y-2">
                            {question.options?.map((option, optionIndex) => {
                              const userAnswers = question.userAnswer as string[] || []
                              const correctAnswers = question.correctAnswer as string[] || []
                              const isUserAnswer = userAnswers.includes(option)
                              const isCorrectAnswer = correctAnswers.includes(option)
                              
                              return (
                                <div 
                                  key={optionIndex} 
                                  className={`p-3 rounded-lg border ${
                                    isCorrectAnswer ? 'bg-green-50 border-green-200' :
                                    isUserAnswer && !isCorrectAnswer ? 'bg-red-50 border-red-200' :
                                    'bg-gray-50 border-gray-200'
                                  }`}
                                >
                                  <div className="flex items-center space-x-2">
                                    {isCorrectAnswer && <CheckCircle className="h-4 w-4 text-green-600" />}
                                    {isUserAnswer && !isCorrectAnswer && <XCircle className="h-4 w-4 text-red-600" />}
                                    <span>{option}</span>
                                    {isUserAnswer && <Badge variant="outline" className="ml-auto">Selected</Badge>}
                                    {isCorrectAnswer && <Badge className="bg-green-100 text-green-800 ml-auto">Correct</Badge>}
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        )}
                        
                        {(question.type === 'text' || question.type === 'essay') && (
                          <div className="space-y-3">
                            <div>
                              <div className="text-sm font-medium text-gray-700 mb-2">Your Answer:</div>
                              <div className="p-3 bg-gray-50 rounded-lg border">
                                {question.userAnswer || 'No answer provided'}
                              </div>
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-700 mb-2">Sample Answer:</div>
                              <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                                {question.correctAnswer}
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {question.explanation && (
                          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <div className="text-sm font-medium text-blue-800 mb-2">Explanation:</div>
                            <div className="text-sm text-blue-700">{question.explanation}</div>
                          </div>
                        )}
                        
                        <div className="flex justify-between items-center text-sm text-gray-600 pt-2 border-t">
                          <span>Points earned: {question.pointsEarned}/{question.points}</span>
                          <span>Time spent: {formatTime(question.timeSpent)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>
              
              <TabsContent value="analytics" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Performance Analytics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div>
                        <h4 className="font-medium mb-3">Question Type Performance</h4>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Multiple Choice</span>
                            <div className="flex items-center space-x-2">
                              <Progress value={85} className="w-24 h-2" />
                              <span className="text-sm font-medium">85%</span>
                            </div>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Multiple Select</span>
                            <div className="flex items-center space-x-2">
                              <Progress value={75} className="w-24 h-2" />
                              <span className="text-sm font-medium">75%</span>
                            </div>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Text/Essay</span>
                            <div className="flex items-center space-x-2">
                              <Progress value={90} className="w-24 h-2" />
                              <span className="text-sm font-medium">90%</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium mb-3">Time Management</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-3 bg-blue-50 rounded-lg">
                            <div className="text-sm text-blue-600">Fastest Question</div>
                            <div className="font-bold text-blue-800">0:15</div>
                          </div>
                          <div className="p-3 bg-orange-50 rounded-lg">
                            <div className="text-sm text-orange-600">Slowest Question</div>
                            <div className="font-bold text-orange-800">7:00</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href={`/student/tests/${testId}/start`}>
                  <Button variant="outline" className="w-full">
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Retake Test
                  </Button>
                </Link>
                <Link href="/student/tests">
                  <Button variant="outline" className="w-full">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Browse Tests
                  </Button>
                </Link>
                <Link href="/student/analytics">
                  <Button variant="outline" className="w-full">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    View Analytics
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 text-sm">
                  {result.percentage >= 90 ? (
                    <div className="p-3 bg-green-50 rounded-lg">
                      <div className="font-medium text-green-800">Excellent Performance!</div>
                      <div className="text-green-700">You're ready for more advanced tests. Consider taking the next level.</div>
                    </div>
                  ) : result.percentage >= 70 ? (
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="font-medium text-blue-800">Good Job!</div>
                      <div className="text-blue-700">Review the questions you missed and practice similar topics.</div>
                    </div>
                  ) : (
                    <div className="p-3 bg-yellow-50 rounded-lg">
                      <div className="font-medium text-yellow-800">Keep Practicing!</div>
                      <div className="text-yellow-700">Focus on understanding the concepts and take more practice tests.</div>
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <div className="font-medium">Suggested Study Areas:</div>
                    <ul className="space-y-1 text-gray-600">
                      <li>• Reading comprehension strategies</li>
                      <li>• Vocabulary building</li>
                      <li>• Time management techniques</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}