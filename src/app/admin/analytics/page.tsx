'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import ProtectedRoute from '@/components/admin/ProtectedRoute'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Users,
  BookOpen,
  FileText,
  Award,
  Clock,
  BarChart3,
  PieChart,
  Activity,
  Calendar
} from 'lucide-react'

interface AnalyticsData {
  userMetrics: {
    totalUsers: number
    activeUsers: number
    newUsersThisMonth: number
    userGrowthRate: number
    usersByRole: {
      students: number
      moderators: number
      admins: number
    }
    userRetentionRate: number
  }
  testMetrics: {
    totalTests: number
    publishedTests: number
    draftTests: number
    archivedTests: number
    averageTestDuration: number
    testCompletionRate: number
    testsByCategory: Array<{
      category: string
      count: number
    }>
    testsByDifficulty: Array<{
      difficulty: string
      count: number
    }>
  }
  submissionMetrics: {
    totalSubmissions: number
    submissionsThisMonth: number
    averageScore: number
    passRate: number
    submissionGrowthRate: number
    topPerformingTests: Array<{
      testId: string
      testTitle: string
      averageScore: number
      submissionCount: number
    }>
    scoreDistribution: Array<{
      range: string
      count: number
    }>
  }
  performanceMetrics: {
    averageResponseTime: number
    systemUptime: number
    errorRate: number
    peakUsageHours: Array<{
      hour: number
      userCount: number
    }>
  }
  monthlyTrends: Array<{
    month: string
    users: number
    tests: number
    submissions: number
    averageScore: number
  }>
}

export default function AdminAnalyticsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [timeRange, setTimeRange] = useState('30d')

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/auth/login')
      return
    }
    if (session.user.role !== 'admin') {
      router.push('/auth/login')
      return
    }
    
    fetchAnalytics()
  }, [session, status, router, timeRange])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(`/api/admin/analytics?timeRange=${timeRange}`)
      if (!response.ok) {
        throw new Error('Failed to fetch analytics')
      }
      
      const data = await response.json()
      setAnalytics(data)
    } catch (error) {
      console.error('Error fetching analytics:', error)
      setError('Failed to load analytics')
    } finally {
      setLoading(false)
    }
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M'
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K'
    }
    return num.toString()
  }

  const formatPercentage = (num: number) => {
    return `${num.toFixed(1)}%`
  }

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}h ${mins}m`
  }

  const getTrendIcon = (value: number) => {
    if (value > 0) return <TrendingUp className="h-4 w-4 text-green-500" />
    if (value < 0) return <TrendingDown className="h-4 w-4 text-red-500" />
    return <Activity className="h-4 w-4 text-gray-500" />
  }

  const getTrendColor = (value: number) => {
    if (value > 0) return 'text-green-600'
    if (value < 0) return 'text-red-600'
    return 'text-gray-600'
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
            <CardTitle className="text-red-600">Error Loading Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={fetchAnalytics} className="w-full">
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!session || session.user.role !== 'admin' || !analytics) {
    return null
  }

  return (
    <ProtectedRoute requiredRole="admin">
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => router.push('/admin/dashboard')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
                <p className="text-gray-600">Comprehensive system insights and metrics</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="1y">Last year</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatNumber(analytics.userMetrics.totalUsers)}</div>
              <div className="flex items-center text-xs text-muted-foreground">
                {getTrendIcon(analytics.userMetrics.userGrowthRate)}
                <span className={`ml-1 ${getTrendColor(analytics.userMetrics.userGrowthRate)}`}>
                  {formatPercentage(Math.abs(analytics.userMetrics.userGrowthRate))} from last period
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatNumber(analytics.userMetrics.activeUsers)}</div>
              <div className="text-xs text-muted-foreground">
                {formatPercentage((analytics.userMetrics.activeUsers / analytics.userMetrics.totalUsers) * 100)} of total users
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Tests</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatNumber(analytics.testMetrics.totalTests)}</div>
              <div className="text-xs text-muted-foreground">
                {analytics.testMetrics.publishedTests} published, {analytics.testMetrics.draftTests} drafts
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatPercentage(analytics.submissionMetrics.averageScore)}</div>
              <div className="text-xs text-muted-foreground">
                {formatPercentage(analytics.submissionMetrics.passRate)} pass rate
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                User Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Students</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full" 
                        style={{ width: `${(analytics.userMetrics.usersByRole.students / analytics.userMetrics.totalUsers) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600">{analytics.userMetrics.usersByRole.students}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Moderators</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full" 
                        style={{ width: `${(analytics.userMetrics.usersByRole.moderators / analytics.userMetrics.totalUsers) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600">{analytics.userMetrics.usersByRole.moderators}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Admins</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-orange-500 h-2 rounded-full" 
                        style={{ width: `${(analytics.userMetrics.usersByRole.admins / analytics.userMetrics.totalUsers) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600">{analytics.userMetrics.usersByRole.admins}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <PieChart className="h-5 w-5 mr-2" />
                Test Categories
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analytics.testMetrics.testsByCategory.map((category, index) => (
                  <div key={category.category} className="flex justify-between items-center">
                    <span className="text-sm font-medium">{category.category}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            index === 0 ? 'bg-blue-500' :
                            index === 1 ? 'bg-green-500' :
                            index === 2 ? 'bg-yellow-500' :
                            'bg-purple-500'
                          }`}
                          style={{ width: `${(category.count / analytics.testMetrics.totalTests) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600">{category.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                Performance Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Avg Response Time</span>
                  <span className="text-sm font-medium">{analytics.performanceMetrics.averageResponseTime}ms</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">System Uptime</span>
                  <span className="text-sm font-medium">{formatPercentage(analytics.performanceMetrics.systemUptime)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Error Rate</span>
                  <span className="text-sm font-medium">{formatPercentage(analytics.performanceMetrics.errorRate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Completion Rate</span>
                  <span className="text-sm font-medium">{formatPercentage(analytics.testMetrics.testCompletionRate)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                Score Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analytics.submissionMetrics.scoreDistribution.map((range, index) => (
                  <div key={range.range} className="flex justify-between items-center">
                    <span className="text-sm font-medium">{range.range}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            index === 0 ? 'bg-red-500' :
                            index === 1 ? 'bg-yellow-500' :
                            index === 2 ? 'bg-blue-500' :
                            'bg-green-500'
                          }`}
                          style={{ width: `${(range.count / analytics.submissionMetrics.totalSubmissions) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600">{range.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Award className="h-5 w-5 mr-2" />
                Top Performing Tests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analytics.submissionMetrics.topPerformingTests.slice(0, 5).map((test) => (
                  <div key={test.testId} className="flex justify-between items-center">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{test.testTitle}</p>
                      <p className="text-xs text-gray-500">{test.submissionCount} submissions</p>
                    </div>
                    <div className="text-sm font-medium text-green-600">
                      {formatPercentage(test.averageScore)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Monthly Trends
            </CardTitle>
            <CardDescription>
              Platform growth and performance over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Month</th>
                    <th className="text-right py-2">Users</th>
                    <th className="text-right py-2">Tests</th>
                    <th className="text-right py-2">Submissions</th>
                    <th className="text-right py-2">Avg Score</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.monthlyTrends.map((trend) => (
                    <tr key={trend.month} className="border-b">
                      <td className="py-2 font-medium">{trend.month}</td>
                      <td className="text-right py-2">{formatNumber(trend.users)}</td>
                      <td className="text-right py-2">{formatNumber(trend.tests)}</td>
                      <td className="text-right py-2">{formatNumber(trend.submissions)}</td>
                      <td className="text-right py-2">{formatPercentage(trend.averageScore)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
    </ProtectedRoute>
  )
}