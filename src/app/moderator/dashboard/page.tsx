'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Users, 
  BookOpen, 
  MessageSquare, 
  TrendingUp, 
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Edit,
  Eye,
  BarChart3,
  FileText,
  Settings,
  Calendar
} from 'lucide-react'

interface ModeratorStats {
  totalStudents: number
  activeTests: number
  pendingReviews: number
  messagesUnread: number
  testsCreated: number
  averageScore: number
}

interface Student {
  id: string
  name: string
  email: string
  testsCompleted: number
  averageScore: number
  lastActive: string
  status: 'active' | 'inactive'
}

interface TestOverview {
  id: string
  title: string
  category: string
  studentsAttempted: number
  averageScore: number
  status: 'active' | 'draft' | 'archived'
  createdAt: string
}

interface PendingReview {
  id: string
  studentName: string
  testTitle: string
  submittedAt: string
  type: 'essay' | 'speaking' | 'manual_review'
}

export default function ModeratorDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<ModeratorStats | null>(null)
  const [recentStudents, setRecentStudents] = useState<Student[]>([])
  const [testOverviews, setTestOverviews] = useState<TestOverview[]>([])
  const [pendingReviews, setPendingReviews] = useState<PendingReview[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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
    
    fetchDashboardData()
  }, [session, status, router])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/moderator/dashboard')
      if (!response.ok) {
        throw new Error('Failed to fetch dashboard data')
      }
      
      const data = await response.json()
      setStats(data.stats)
      setRecentStudents(data.recentStudents)
      setTestOverviews(data.testOverviews)
      setPendingReviews(data.pendingReviews)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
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
            <CardTitle className="text-red-600">Error Loading Dashboard</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={fetchDashboardData} className="w-full">
              <Clock className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!session || session.user.role !== 'moderator') {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Moderator Dashboard</h1>
              <p className="text-gray-600">Manage students, tests, and content</p>
            </div>
            <div className="flex space-x-4">
              <Button variant="outline" asChild>
                <Link href="/moderator/messages">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Messages
                  {stats.messagesUnread > 0 && (
                    <Badge className="ml-2 bg-red-500">{stats.messagesUnread}</Badge>
                  )}
                </Link>
              </Button>
              <Button asChild>
                <Link href="/moderator/tests/create">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Test
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalStudents}</div>
                  <p className="text-xs text-muted-foreground">
                    Registered students
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Tests</CardTitle>
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.activeTests}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.testsCreated} total created
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">{stats.pendingReviews}</div>
                  <p className="text-xs text-muted-foreground">
                    Requires attention
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Score</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.averageScore}%</div>
              <p className="text-xs text-muted-foreground">
                Across all tests
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="flex items-center">
                      <Users className="h-5 w-5 mr-2" />
                      Recent Student Activity
                    </CardTitle>
                    <CardDescription>
                      Monitor student progress and engagement
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/moderator/students">
                      View All
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentStudents.map((student) => (
                    <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <div>
                            <h4 className="font-medium">{student.name}</h4>
                            <p className="text-sm text-gray-600">{student.email}</p>
                          </div>
                          <Badge 
                            variant={student.status === 'active' ? 'default' : 'secondary'}
                          >
                            {student.status}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">{student.averageScore}% avg</div>
                        <div className="text-xs text-gray-500">{student.testsCompleted} tests</div>
                        <div className="text-xs text-gray-500">Last: {student.lastActive}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="flex items-center">
                      <BookOpen className="h-5 w-5 mr-2" />
                      Test Performance Overview
                    </CardTitle>
                    <CardDescription>
                      Monitor how your tests are performing
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/moderator/tests">
                      Manage Tests
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {testOverviews.map((test) => (
                    <div key={test.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <div>
                            <h4 className="font-medium">{test.title}</h4>
                            <p className="text-sm text-gray-600">{test.category} • Created {test.createdAt}</p>
                          </div>
                          <Badge 
                            variant={test.status === 'active' ? 'default' : 
                                   test.status === 'draft' ? 'secondary' : 'outline'}
                          >
                            {test.status}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">{test.averageScore}% avg</div>
                        <div className="text-xs text-gray-500">{test.studentsAttempted} attempts</div>
                        <div className="flex space-x-2 mt-2">
                          <Button size="sm" variant="outline" asChild>
                            <Link href={`/moderator/tests/${test.id}`}>
                              <Eye className="h-3 w-3" />
                            </Link>
                          </Button>
                          <Button size="sm" variant="outline" asChild>
                            <Link href={`/moderator/tests/${test.id}/edit`}>
                              <Edit className="h-3 w-3" />
                            </Link>
                          </Button>
                        </div>
                      </div>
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
                  <AlertCircle className="h-5 w-5 mr-2" />
                  Pending Reviews
                </CardTitle>
                <CardDescription>
                  Items requiring your attention
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingReviews.map((review) => (
                    <div key={review.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <Badge 
                          variant={review.type === 'essay' ? 'default' : 
                                 review.type === 'speaking' ? 'secondary' : 'outline'}
                        >
                          {review.type}
                        </Badge>
                        <span className="text-xs text-gray-500">{review.submittedAt}</span>
                      </div>
                      <h4 className="font-medium text-sm">{review.testTitle}</h4>
                      <p className="text-sm text-gray-600 mb-3">by {review.studentName}</p>
                      <Button size="sm" className="w-full" asChild>
                        <Link href={`/moderator/reviews/${review.id}`}>
                          Review Now
                        </Link>
                      </Button>
                    </div>
                  ))}
                </div>
                {pendingReviews.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle2 className="h-8 w-8 mx-auto mb-2" />
                    <p>All caught up!</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Settings className="h-5 w-5 mr-2" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <Link href="/moderator/analytics">
                      <BarChart3 className="h-4 w-4 mr-2" />
                      View Analytics
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <Link href="/moderator/reports">
                      <FileText className="h-4 w-4 mr-2" />
                      Generate Reports
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <Link href="/moderator/schedule">
                      <Calendar className="h-4 w-4 mr-2" />
                      Manage Schedule
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <Link href="/gallery">
                      <Users className="h-4 w-4 mr-2" />
                      Gallery Management
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}