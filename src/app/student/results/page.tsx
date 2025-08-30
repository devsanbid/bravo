'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { StudentLayout } from '@/components/layout/StudentLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import {
  Trophy,
  TrendingUp,
  TrendingDown,
  Clock,
  Target,
  Award,
  BookOpen,
  Calendar,
  Search,
  Filter,
  Download,
  Eye,
  CheckCircle,
  XCircle,
  BarChart3
} from 'lucide-react'
import { format } from 'date-fns'
import Link from 'next/link'

interface TestResult {
  id: string
  testId: string
  testTitle: string
  category: string
  difficulty: string
  totalScore: number
  maxScore: number
  percentage: number
  timeSpent: number
  status: 'passed' | 'failed' | 'completed'
  completedAt: string
  passingScore: number
  questionsCorrect: number
  totalQuestions: number
}

interface PerformanceStats {
  totalTests: number
  averageScore: number
  bestScore: number
  totalTimeSpent: number
  passRate: number
  improvementRate: number
}

interface CategoryPerformance {
  category: string
  testsCompleted: number
  averageScore: number
  bestScore: number
  improvement: number
}

export default function ResultsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [results, setResults] = useState<TestResult[]>([])
  const [filteredResults, setFilteredResults] = useState<TestResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState<PerformanceStats | null>(null)
  const [categoryPerformance, setCategoryPerformance] = useState<CategoryPerformance[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [dateRange, setDateRange] = useState('all')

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

    const fetchResults = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const response = await fetch('/api/student/results')
        
        if (!response.ok) {
          throw new Error('Failed to load test results')
        }
        
        const data = await response.json()
        setResults(data.results)
        calculateStats(data.results)
        calculateCategoryPerformance(data.results)
      } catch (error) {
        console.error('Error fetching results:', error)
        setError(error instanceof Error ? error.message : 'Failed to load test results')
      } finally {
        setLoading(false)
      }
    }

    fetchResults()
  }, [session, status, router])

  useEffect(() => {
    let filtered = results

    if (searchTerm) {
      filtered = filtered.filter(result => 
        result.testTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        result.category.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(result => result.category === selectedCategory)
    }

    if (selectedStatus !== 'all') {
      filtered = filtered.filter(result => result.status === selectedStatus)
    }

    if (dateRange !== 'all') {
      const now = new Date()
      const filterDate = new Date()
      
      switch (dateRange) {
        case 'week':
          filterDate.setDate(now.getDate() - 7)
          break
        case 'month':
          filterDate.setMonth(now.getMonth() - 1)
          break
        case 'quarter':
          filterDate.setMonth(now.getMonth() - 3)
          break
      }
      
      filtered = filtered.filter(result => 
        new Date(result.completedAt) >= filterDate
      )
    }

    setFilteredResults(filtered)
  }, [results, searchTerm, selectedCategory, selectedStatus, dateRange])

  const calculateStats = (results: TestResult[]) => {
    if (results.length === 0) {
      setStats(null)
      return
    }

    const totalTests = results.length
    const averageScore = results.reduce((sum, result) => sum + result.percentage, 0) / totalTests
    const bestScore = Math.max(...results.map(result => result.percentage))
    const totalTimeSpent = results.reduce((sum, result) => sum + result.timeSpent, 0)
    const passedTests = results.filter(result => result.status === 'passed').length
    const passRate = (passedTests / totalTests) * 100

    const sortedByDate = [...results].sort((a, b) => 
      new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
    )
    const firstHalf = sortedByDate.slice(0, Math.floor(sortedByDate.length / 2))
    const secondHalf = sortedByDate.slice(Math.floor(sortedByDate.length / 2))
    
    const firstHalfAvg = firstHalf.length > 0 ? 
      firstHalf.reduce((sum, result) => sum + result.percentage, 0) / firstHalf.length : 0
    const secondHalfAvg = secondHalf.length > 0 ? 
      secondHalf.reduce((sum, result) => sum + result.percentage, 0) / secondHalf.length : 0
    
    const improvementRate = firstHalf.length > 0 ? 
      ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100 : 0

    setStats({
      totalTests,
      averageScore,
      bestScore,
      totalTimeSpent,
      passRate,
      improvementRate
    })
  }

  const calculateCategoryPerformance = (results: TestResult[]) => {
    const categoryMap = new Map<string, TestResult[]>()
    
    results.forEach(result => {
      if (!categoryMap.has(result.category)) {
        categoryMap.set(result.category, [])
      }
      categoryMap.get(result.category)!.push(result)
    })

    const categoryPerf: CategoryPerformance[] = []
    
    categoryMap.forEach((categoryResults, category) => {
      const testsCompleted = categoryResults.length
      const averageScore = categoryResults.reduce((sum, result) => sum + result.percentage, 0) / testsCompleted
      const bestScore = Math.max(...categoryResults.map(result => result.percentage))
      
      const sortedByDate = [...categoryResults].sort((a, b) => 
        new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
      )
      const firstResult = sortedByDate[0]
      const lastResult = sortedByDate[sortedByDate.length - 1]
      const improvement = sortedByDate.length > 1 ? 
        lastResult.percentage - firstResult.percentage : 0

      categoryPerf.push({
        category,
        testsCompleted,
        averageScore,
        bestScore,
        improvement
      })
    })

    setCategoryPerformance(categoryPerf)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'passed': return 'bg-green-100 text-green-800'
      case 'failed': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'IELTS': return 'bg-blue-100 text-blue-800'
      case 'TOEFL': return 'bg-purple-100 text-purple-800'
      case 'General English': return 'bg-orange-100 text-orange-800'
      case 'Academic Writing': return 'bg-pink-100 text-pink-800'
      case 'Speaking Practice': return 'bg-indigo-100 text-indigo-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return `${hours}h ${minutes}m`
  }

  const chartData = filteredResults.slice(-10).map((result, index) => ({
    test: `Test ${index + 1}`,
    score: result.percentage,
    date: format(new Date(result.completedAt), 'MMM dd')
  }))

  const categoryChartData = categoryPerformance.map(cat => ({
    category: cat.category,
    average: cat.averageScore,
    tests: cat.testsCompleted
  }))

  const COLORS = ['#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444', '#10B981']

  if (status === 'loading' || loading) {
    return (
      <StudentLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-orange-500"></div>
        </div>
      </StudentLayout>
    )
  }

  if (error) {
    return (
      <StudentLayout>
        <div className="min-h-screen flex items-center justify-center">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-red-600">Error Loading Results</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">{error}</p>
              <div className="flex space-x-2">
                <Button onClick={() => window.location.reload()} className="flex-1">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Retry
                </Button>
                <Button onClick={() => router.push('/student/dashboard')} variant="outline" className="flex-1">
                  Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </StudentLayout>
    )
  }

  if (!session || session.user.role !== 'student') {
    return null
  }

  return (
    <StudentLayout>
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Test Results</h1>
                <p className="text-gray-600">Track your progress and performance across all tests</p>
              </div>
              <div className="flex space-x-3">
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export Results
                </Button>
                <Button asChild>
                  <Link href="/student/tests">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Take New Test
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
                  <CardTitle className="text-sm font-medium">Total Tests</CardTitle>
                  <Trophy className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalTests}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.passRate.toFixed(1)}% pass rate
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Score</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.averageScore.toFixed(1)}%</div>
                  <p className="text-xs text-muted-foreground">
                    Best: {stats.bestScore}%
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Time Spent</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatTime(stats.totalTimeSpent)}</div>
                  <p className="text-xs text-muted-foreground">
                    Avg: {formatTime(stats.totalTimeSpent / stats.totalTests)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Improvement</CardTitle>
                  {stats.improvementRate >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${
                    stats.improvementRate >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stats.improvementRate >= 0 ? '+' : ''}{stats.improvementRate.toFixed(1)}%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    vs. earlier tests
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="history">Test History</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Performance Trend</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Line 
                          type="monotone" 
                          dataKey="score" 
                          stroke="#3B82F6" 
                          strokeWidth={2}
                          dot={{ fill: '#3B82F6' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Category Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={categoryChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="category" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Bar dataKey="average" fill="#8B5CF6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Category Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {categoryPerformance.map((category) => (
                      <div key={category.category} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <Badge className={getCategoryColor(category.category)}>
                            {category.category}
                          </Badge>
                          <span className="text-sm text-gray-500">
                            {category.testsCompleted} tests
                          </span>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm">Average:</span>
                            <span className="font-medium">{category.averageScore.toFixed(1)}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">Best:</span>
                            <span className="font-medium">{category.bestScore}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">Improvement:</span>
                            <span className={`font-medium ${
                              category.improvement >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {category.improvement >= 0 ? '+' : ''}{category.improvement.toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="history" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Filter Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search tests..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        <SelectItem value="IELTS">IELTS</SelectItem>
                        <SelectItem value="TOEFL">TOEFL</SelectItem>
                        <SelectItem value="General English">General English</SelectItem>
                        <SelectItem value="Academic Writing">Academic Writing</SelectItem>
                        <SelectItem value="Speaking Practice">Speaking Practice</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                      <SelectTrigger>
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="passed">Passed</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={dateRange} onValueChange={setDateRange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Date Range" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Time</SelectItem>
                        <SelectItem value="week">Last Week</SelectItem>
                        <SelectItem value="month">Last Month</SelectItem>
                        <SelectItem value="quarter">Last 3 Months</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Test History ({filteredResults.length} results)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {filteredResults.map((result) => (
                      <div key={result.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-medium">{result.testTitle}</h3>
                            <Badge className={getCategoryColor(result.category)}>
                              {result.category}
                            </Badge>
                            <Badge className={getStatusColor(result.status)}>
                              {result.status === 'passed' ? (
                                <CheckCircle className="h-3 w-3 mr-1" />
                              ) : (
                                <XCircle className="h-3 w-3 mr-1" />
                              )}
                              {result.status}
                            </Badge>
                          </div>
                          <div className="flex items-center space-x-6 text-sm text-gray-500">
                            <span>Score: {result.totalScore}/{result.maxScore} ({result.percentage}%)</span>
                            <span>Time: {formatTime(result.timeSpent)}</span>
                            <span>Completed: {format(new Date(result.completedAt), 'MMM dd, yyyy')}</span>
                          </div>
                          <div className="mt-2">
                            <Progress value={result.percentage} className="h-2" />
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 ml-4">
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/student/tests/${result.testId}/results`}>
                              <Eye className="h-4 w-4 mr-1" />
                              View Details
                            </Link>
                          </Button>
                        </div>
                      </div>
                    ))}
                    
                    {filteredResults.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p>No test results found matching your criteria.</p>
                        <Button asChild className="mt-4">
                          <Link href="/student/tests">
                            Take Your First Test
                          </Link>
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Score Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Excellent (90-100%)', value: filteredResults.filter(r => r.percentage >= 90).length },
                            { name: 'Good (80-89%)', value: filteredResults.filter(r => r.percentage >= 80 && r.percentage < 90).length },
                            { name: 'Average (70-79%)', value: filteredResults.filter(r => r.percentage >= 70 && r.percentage < 80).length },
                            { name: 'Below Average (<70%)', value: filteredResults.filter(r => r.percentage < 70).length }
                          ]}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          label
                        >
                          {COLORS.map((color, index) => (
                            <Cell key={`cell-${index}`} fill={color} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Monthly Progress</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Area 
                          type="monotone" 
                          dataKey="score" 
                          stroke="#3B82F6" 
                          fill="#3B82F6" 
                          fillOpacity={0.3}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </StudentLayout>
  )
}