'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  ArrowLeft,
  Edit,
  Trash2,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  BarChart3,
  Calendar,
  BookOpen,
  Target
} from 'lucide-react'

interface Question {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation?: string
}

interface TestDetails {
  id: string
  title: string
  description: string
  category: string
  difficulty: 'easy' | 'medium' | 'hard'
  timeLimit: number
  questions: Question[]
  status: 'draft' | 'published' | 'archived'
  createdAt: string
  updatedAt: string
  createdBy: {
    id: string
    name: string
    email: string
  }
  stats: {
    totalAttempts: number
    averageScore: number
    passRate: number
    completionRate: number
  }
  recentSubmissions: {
    id: string
    studentName: string
    studentEmail: string
    score: number
    completedAt: string
    timeSpent: number
  }[]
}

interface TestDetailsPageProps {
  params: {
    id: string
  }
}

export default function TestDetailsPage({ params }: TestDetailsPageProps) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [test, setTest] = useState<TestDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/auth/login')
      return
    }
    if (session.user.role !== 'moderator') {
      router.push('/auth/login')
      return
    }
    
    fetchTestDetails()
  }, [session, status, router, params.id])

  const fetchTestDetails = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(`/api/moderator/tests/${params.id}`)
      if (!response.ok) {
        throw new Error('Failed to fetch test details')
      }
      
      const data = await response.json()
      setTest(data)
    } catch (error) {
      console.error('Error fetching test details:', error)
      setError('Failed to load test details')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this test? This action cannot be undone.')) {
      return
    }

    try {
      setDeleteLoading(true)
      const response = await fetch(`/api/moderator/tests/${params.id}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) {
        throw new Error('Failed to delete test')
      }
      
      router.push('/moderator/tests')
    } catch (error) {
      console.error('Error deleting test:', error)
      alert('Failed to delete test')
    } finally {
      setDeleteLoading(false)
    }
  }

  const handleStatusChange = async (newStatus: string) => {
    try {
      const response = await fetch(`/api/moderator/tests/${params.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      })
      
      if (!response.ok) {
        throw new Error('Failed to update test status')
      }
      
      fetchTestDetails()
    } catch (error) {
      console.error('Error updating test status:', error)
      alert('Failed to update test status')
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'hard': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800'
      case 'draft': return 'bg-yellow-100 text-yellow-800'
      case 'archived': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}h ${mins}m`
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
            <div className="space-y-2">
              <Button onClick={fetchTestDetails} className="w-full">
                Retry
              </Button>
              <Button variant="outline" onClick={() => router.push('/moderator/tests')} className="w-full">
                Back to Tests
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!session || session.user.role !== 'moderator' || !test) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => router.push('/moderator/tests')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Tests
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{test.title}</h1>
                <p className="text-gray-600">{test.description}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" onClick={() => router.push(`/moderator/tests/${test.id}/edit`)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleDelete}
                disabled={deleteLoading}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {deleteLoading ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center">
                    <BookOpen className="h-5 w-5 mr-2" />
                    Test Information
                  </span>
                  <div className="flex space-x-2">
                    <Badge className={getDifficultyColor(test.difficulty)}>
                      {test.difficulty}
                    </Badge>
                    <Badge className={getStatusColor(test.status)}>
                      {test.status}
                    </Badge>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <BookOpen className="h-6 w-6 mx-auto mb-2 text-blue-600" />
                    <div className="text-2xl font-bold text-blue-600">{test.questions.length}</div>
                    <div className="text-sm text-gray-600">Questions</div>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <Clock className="h-6 w-6 mx-auto mb-2 text-green-600" />
                    <div className="text-2xl font-bold text-green-600">{formatTime(test.timeLimit)}</div>
                    <div className="text-sm text-gray-600">Time Limit</div>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <Target className="h-6 w-6 mx-auto mb-2 text-purple-600" />
                    <div className="text-2xl font-bold text-purple-600">{test.category}</div>
                    <div className="text-sm text-gray-600">Category</div>
                  </div>
                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <Calendar className="h-6 w-6 mx-auto mb-2 text-orange-600" />
                    <div className="text-sm font-bold text-orange-600">
                      {new Date(test.createdAt).toLocaleDateString()}
                    </div>
                    <div className="text-sm text-gray-600">Created</div>
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <h4 className="font-medium mb-2">Created by</h4>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <span>{test.createdBy.name}</span>
                    <span>•</span>
                    <span>{test.createdBy.email}</span>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Status Actions</h4>
                  <div className="flex space-x-2">
                    {test.status === 'draft' && (
                      <Button size="sm" onClick={() => handleStatusChange('published')}>
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Publish
                      </Button>
                    )}
                    {test.status === 'published' && (
                      <Button size="sm" variant="outline" onClick={() => handleStatusChange('archived')}>
                        <XCircle className="h-4 w-4 mr-1" />
                        Archive
                      </Button>
                    )}
                    {test.status === 'archived' && (
                      <Button size="sm" onClick={() => handleStatusChange('published')}>
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Republish
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BookOpen className="h-5 w-5 mr-2" />
                  Questions ({test.questions.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {test.questions.map((question, index) => (
                    <div key={question.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-medium text-lg">
                          {index + 1}. {question.question}
                        </h4>
                      </div>
                      <div className="space-y-2 mb-3">
                        {question.options.map((option, optionIndex) => (
                          <div 
                            key={optionIndex} 
                            className={`p-2 rounded border ${
                              optionIndex === question.correctAnswer 
                                ? 'bg-green-50 border-green-200' 
                                : 'bg-gray-50'
                            }`}
                          >
                            <div className="flex items-center">
                              <span className="font-medium mr-2">
                                {String.fromCharCode(65 + optionIndex)}.
                              </span>
                              <span>{option}</span>
                              {optionIndex === question.correctAnswer && (
                                <CheckCircle className="h-4 w-4 ml-2 text-green-600" />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                      {question.explanation && (
                        <div className="bg-blue-50 p-3 rounded border border-blue-200">
                          <h5 className="font-medium text-blue-800 mb-1">Explanation:</h5>
                          <p className="text-blue-700 text-sm">{question.explanation}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Statistics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Total Attempts</span>
                    <span className="font-bold">{test.stats.totalAttempts}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Average Score</span>
                    <span className={`font-bold ${getScoreColor(test.stats.averageScore)}`}>
                      {test.stats.averageScore}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Pass Rate</span>
                    <span className={`font-bold ${getScoreColor(test.stats.passRate)}`}>
                      {test.stats.passRate}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Completion Rate</span>
                    <span className="font-bold">{test.stats.completionRate}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  Recent Submissions
                </CardTitle>
              </CardHeader>
              <CardContent>
                {test.recentSubmissions.length === 0 ? (
                  <div className="text-center py-4 text-gray-500">
                    <Users className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm">No submissions yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {test.recentSubmissions.map((submission) => (
                      <div key={submission.id} className="border rounded-lg p-3">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <div className="font-medium text-sm">{submission.studentName}</div>
                            <div className="text-xs text-gray-600">{submission.studentEmail}</div>
                          </div>
                          <div className={`text-lg font-bold ${getScoreColor(submission.score)}`}>
                            {submission.score}%
                          </div>
                        </div>
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>Time: {formatTime(submission.timeSpent)}</span>
                          <span>{new Date(submission.completedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}