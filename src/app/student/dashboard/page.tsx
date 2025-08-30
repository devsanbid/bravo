'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { StudentLayout } from '@/components/layout/StudentLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  BookOpen, 
  Clock, 
  Trophy, 
  TrendingUp, 
  MessageSquare, 
  Calendar,
  Target,
  Award,
  Users,
  BarChart3,
  PlayCircle,
  CheckCircle2,
  AlertCircle,
  Star,
  ArrowUpRight
} from 'lucide-react'

interface DashboardStats {
  totalTests: number
  completedTests: number
  averageScore: number
  studyHours: number
  rank: number
  totalStudents: number
}

interface RecentTest {
  id: string
  title: string
  score: number
  totalQuestions: number
  completedAt: string
  status: 'completed' | 'in_progress' | 'not_started'
}

interface UpcomingTest {
  id: string
  title: string
  category: string
  duration: number
  totalQuestions: number
  difficulty: 'beginner' | 'intermediate' | 'advanced'
}

interface DashboardData {
  stats: DashboardStats
  recentTests: RecentTest[]
  upcomingTests: UpcomingTest[]
}

export default function StudentDashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/student/dashboard')
        
        if (!response.ok) {
          throw new Error('Failed to fetch dashboard data')
        }
        
        const data = await response.json()
        setDashboardData(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <StudentLayout>
        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <Skeleton className="h-4 w-24" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-16 mb-2" />
                  <Skeleton className="h-3 w-20" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </StudentLayout>
    )
  }

  if (error) {
    return (
      <StudentLayout>
        <div className="p-6">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error}
            </AlertDescription>
          </Alert>
        </div>
      </StudentLayout>
    )
  }

  if (!dashboardData) {
    return null
  }

  const { stats, recentTests, upcomingTests } = dashboardData
  const completionRate = stats.totalTests > 0 ? (stats.completedTests / stats.totalTests) * 100 : 0

  return (
    <StudentLayout>
      <div className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-orange-600 to-purple-600 bg-clip-text text-transparent">
              Dashboard
            </h1>
            <p className="text-muted-foreground">
              Track your progress and continue your learning journey
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 mt-4 sm:mt-0">
            <Button variant="outline" asChild>
              <Link href="/student/messages">
                <MessageSquare className="h-4 w-4 mr-2" />
                Messages
              </Link>
            </Button>
            <Button asChild className="bg-gradient-to-r from-orange-500 to-purple-600 hover:from-orange-600 hover:to-purple-700">
              <Link href="/student/tests">
                <PlayCircle className="h-4 w-4 mr-2" />
                Take Test
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Tests</CardTitle>
              <div className="p-2 bg-blue-100 rounded-lg">
                <BookOpen className="h-4 w-4 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.totalTests}</div>
              <p className="text-sm text-muted-foreground mt-1">
                <span className="text-green-600 font-medium">{stats.completedTests}</span> completed
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Average Score</CardTitle>
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Trophy className="h-4 w-4 text-yellow-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.averageScore}%</div>
              <div className="flex items-center mt-1">
                <ArrowUpRight className="h-3 w-3 text-green-600 mr-1" />
                <span className="text-sm text-green-600 font-medium">Great progress!</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Study Hours</CardTitle>
              <div className="p-2 bg-purple-100 rounded-lg">
                <Clock className="h-4 w-4 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.studyHours}h</div>
              <p className="text-sm text-muted-foreground mt-1">
                This month
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Class Rank</CardTitle>
              <div className="p-2 bg-orange-100 rounded-lg">
                <Award className="h-4 w-4 text-orange-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">#{stats.rank}</div>
              <p className="text-sm text-muted-foreground mt-1">
                of {stats.totalStudents} students
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <div className="p-2 bg-gradient-to-r from-orange-100 to-purple-100 rounded-lg mr-3">
                    <TrendingUp className="h-5 w-5 text-orange-600" />
                  </div>
                  Progress Overview
                </CardTitle>
                <CardDescription>
                  Your learning progress and completion rate
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between text-sm mb-3">
                      <span className="font-medium">Test Completion</span>
                      <span className="font-bold text-orange-600">{Math.round(completionRate)}%</span>
                    </div>
                    <Progress value={completionRate} className="h-3 bg-gray-100" />
                  </div>
                  <div className="grid grid-cols-2 gap-6 pt-4">
                    <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-100">
                      <div className="text-3xl font-bold text-green-600 mb-1">{stats.completedTests}</div>
                      <div className="text-sm text-green-700 font-medium">Completed</div>
                    </div>
                    <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                      <div className="text-3xl font-bold text-blue-600 mb-1">{stats.totalTests - stats.completedTests}</div>
                      <div className="text-sm text-blue-700 font-medium">Remaining</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <div className="p-2 bg-gradient-to-r from-green-100 to-emerald-100 rounded-lg mr-3">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                  </div>
                  Recent Test Results
                </CardTitle>
                <CardDescription>
                  Your latest test performances
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentTests.length > 0 ? (
                    recentTests.map((test) => (
                      <div key={test.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200 hover:shadow-sm transition-shadow">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">{test.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {test.status === 'completed' ? `${test.totalQuestions} questions` : 'In Progress'}
                          </p>
                        </div>
                        <div className="text-right">
                          {test.status === 'completed' ? (
                            <>
                              <div className="flex items-center space-x-1">
                                <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                <span className="text-lg font-bold text-gray-900">{test.score}%</span>
                              </div>
                              <div className="text-xs text-muted-foreground">{test.completedAt}</div>
                            </>
                          ) : (
                            <Badge variant="secondary" className="bg-blue-100 text-blue-700">In Progress</Badge>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Trophy className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                      <p>No test results yet</p>
                      <p className="text-sm">Take your first test to see results here</p>
                    </div>
                  )}
                </div>
                <div className="mt-6">
                  <Button variant="outline" className="w-full" asChild>
                    <Link href="/student/results">
                      View All Results
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <div className="p-2 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-lg mr-3">
                    <Target className="h-5 w-5 text-blue-600" />
                  </div>
                  Available Tests
                </CardTitle>
                <CardDescription>
                  Ready to take your next test?
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {upcomingTests.length > 0 ? (
                    upcomingTests.map((test) => (
                      <div key={test.id} className="p-4 bg-gradient-to-br from-white to-gray-50 rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
                        <h4 className="font-semibold text-gray-900 mb-3">{test.title}</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Category:</span>
                            <span className="font-medium text-gray-900">{test.category}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Duration:</span>
                            <span className="font-medium text-gray-900">{test.duration} min</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Questions:</span>
                            <span className="font-medium text-gray-900">{test.totalQuestions}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Level:</span>
                            <Badge 
                              variant={test.difficulty === 'beginner' ? 'secondary' : 
                                     test.difficulty === 'intermediate' ? 'default' : 'destructive'}
                              className={test.difficulty === 'beginner' ? 'bg-green-100 text-green-700' :
                                        test.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-700' :
                                        'bg-red-100 text-red-700'}
                            >
                              {test.difficulty}
                            </Badge>
                          </div>
                        </div>
                        <Button className="w-full mt-4 bg-gradient-to-r from-orange-500 to-purple-600 hover:from-orange-600 hover:to-purple-700" size="sm" asChild>
                          <Link href={`/student/tests/${test.id}`}>
                            <PlayCircle className="h-4 w-4 mr-2" />
                            Start Test
                          </Link>
                        </Button>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <BookOpen className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                      <p>No tests available</p>
                      <p className="text-sm">Check back later for new tests</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <div className="p-2 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg mr-3">
                    <BarChart3 className="h-5 w-5 text-purple-600" />
                  </div>
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start hover:bg-gradient-to-r hover:from-orange-50 hover:to-purple-50 hover:border-orange-200" asChild>
                    <Link href="/student/analytics">
                      <TrendingUp className="h-4 w-4 mr-2" />
                      View Analytics
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start hover:bg-gradient-to-r hover:from-orange-50 hover:to-purple-50 hover:border-orange-200" asChild>
                    <Link href="/student/schedule">
                      <Calendar className="h-4 w-4 mr-2" />
                      Study Schedule
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start hover:bg-gradient-to-r hover:from-orange-50 hover:to-purple-50 hover:border-orange-200" asChild>
                    <Link href="/gallery">
                      <Users className="h-4 w-4 mr-2" />
                      Success Stories
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </StudentLayout>
  )
}