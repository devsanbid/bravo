'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { StudentLayout } from '@/components/layout/StudentLayout'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar
} from 'recharts'
import {
  TrendingUp,
  TrendingDown,
  Target,
  Clock,
  Award,
  BookOpen,
  Calendar,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Zap
} from 'lucide-react'

interface PerformanceData {
  date: string
  score: number
  timeSpent: number
  testName: string
}

interface CategoryData {
  category: string
  score: number
  tests: number
  improvement: number
}

interface TimeData {
  period: string
  testsCompleted: number
  averageScore: number
  studyHours: number
}

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState('30d')
  const [loading, setLoading] = useState(true)

  const performanceData: PerformanceData[] = [
    { date: '2024-01-01', score: 65, timeSpent: 45, testName: 'IELTS Reading' },
    { date: '2024-01-03', score: 72, timeSpent: 38, testName: 'TOEFL Listening' },
    { date: '2024-01-05', score: 78, timeSpent: 42, testName: 'IELTS Writing' },
    { date: '2024-01-08', score: 81, timeSpent: 35, testName: 'IELTS Speaking' },
    { date: '2024-01-10', score: 85, timeSpent: 40, testName: 'TOEFL Reading' },
    { date: '2024-01-12', score: 88, timeSpent: 33, testName: 'IELTS Reading' },
    { date: '2024-01-15', score: 92, timeSpent: 37, testName: 'TOEFL Writing' },
    { date: '2024-01-17', score: 89, timeSpent: 41, testName: 'IELTS Listening' },
    { date: '2024-01-20', score: 94, timeSpent: 35, testName: 'IELTS Reading' },
    { date: '2024-01-22', score: 96, timeSpent: 32, testName: 'TOEFL Speaking' }
  ]

  const categoryData: CategoryData[] = [
    { category: 'Reading', score: 88, tests: 15, improvement: 12 },
    { category: 'Writing', score: 82, tests: 12, improvement: 8 },
    { category: 'Listening', score: 85, tests: 18, improvement: 15 },
    { category: 'Speaking', score: 79, tests: 10, improvement: 6 }
  ]

  const timeData: TimeData[] = [
    { period: 'Week 1', testsCompleted: 3, averageScore: 72, studyHours: 8 },
    { period: 'Week 2', testsCompleted: 4, averageScore: 78, studyHours: 12 },
    { period: 'Week 3', testsCompleted: 5, averageScore: 85, studyHours: 15 },
    { period: 'Week 4', testsCompleted: 6, averageScore: 91, studyHours: 18 }
  ]

  const skillDistribution = [
    { name: 'Reading', value: 88, color: '#f97316' },
    { name: 'Writing', value: 82, color: '#8b5cf6' },
    { name: 'Listening', value: 85, color: '#06b6d4' },
    { name: 'Speaking', value: 79, color: '#10b981' }
  ]

  const monthlyProgress = [
    { month: 'Oct', score: 65, tests: 8 },
    { month: 'Nov', score: 72, tests: 12 },
    { month: 'Dec', score: 78, tests: 15 },
    { month: 'Jan', score: 85, tests: 18 }
  ]

  const studyStreak = [
    { value: 85, fill: '#f97316' }
  ]



  const getOverallStats = () => {
    const totalTests = performanceData.length
    const averageScore = Math.round(performanceData.reduce((sum, test) => sum + test.score, 0) / totalTests)
    const totalStudyTime = performanceData.reduce((sum, test) => sum + test.timeSpent, 0)
    const improvement = performanceData[performanceData.length - 1]?.score - performanceData[0]?.score || 0
    
    return { totalTests, averageScore, totalStudyTime, improvement }
  }

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  }

  const stats = getOverallStats()

  return (
    <StudentLayout>
      <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Performance Analytics</h1>
              <p className="text-gray-600">Track your progress and identify areas for improvement</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 3 months</SelectItem>
                  <SelectItem value="1y">Last year</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Tests</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalTests}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <BookOpen className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600">+3 this week</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Average Score</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.averageScore}%</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <Target className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600">+{stats.improvement}% improvement</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Study Time</p>
                  <p className="text-2xl font-bold text-gray-900">{formatTime(stats.totalStudyTime)}</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Clock className="h-6 w-6 text-purple-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <Activity className="h-4 w-4 text-blue-500 mr-1" />
                <span className="text-sm text-blue-600">5h this week</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Study Streak</p>
                  <p className="text-2xl font-bold text-gray-900">12 days</p>
                </div>
                <div className="p-3 bg-orange-100 rounded-full">
                  <Zap className="h-6 w-6 text-orange-600" />
                </div>
              </div>
              <div className="mt-4">
                <ResponsiveContainer width="100%" height={20}>
                  <RadialBarChart data={studyStreak} startAngle={180} endAngle={0}>
                    <RadialBar dataKey="value" cornerRadius={10} fill="#f97316" />
                  </RadialBarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="skills">Skills</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2" />
                    Score Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date" 
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      />
                      <YAxis domain={[0, 100]} />
                      <Tooltip 
                        labelFormatter={(value) => new Date(value).toLocaleDateString()}
                        formatter={(value: any, name: string) => [
                          name === 'score' ? `${value}%` : `${value}min`,
                          name === 'score' ? 'Score' : 'Time Spent'
                        ]}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="score" 
                        stroke="#f97316" 
                        strokeWidth={3}
                        dot={{ fill: '#f97316', strokeWidth: 2, r: 4 }}
                        name="Score"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <PieChartIcon className="h-5 w-5 mr-2" />
                    Skills Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={skillDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={120}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {skillDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: any) => [`${value}%`, 'Score']} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {performanceData.slice(-5).reverse().map((test, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className={`w-3 h-3 rounded-full ${
                          test.score >= 90 ? 'bg-green-500' :
                          test.score >= 80 ? 'bg-blue-500' :
                          test.score >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}></div>
                        <div>
                          <div className="font-medium">{test.testName}</div>
                          <div className="text-sm text-gray-600">
                            {new Date(test.date).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <Badge variant={test.score >= 80 ? 'default' : 'secondary'}>
                          {test.score}%
                        </Badge>
                        <div className="text-sm text-gray-600">
                          {test.timeSpent}min
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    />
                    <YAxis />
                    <Tooltip 
                      labelFormatter={(value) => new Date(value).toLocaleDateString()}
                      formatter={(value: any, name: string) => [
                        name === 'score' ? `${value}%` : `${value}min`,
                        name === 'score' ? 'Score' : 'Time Spent'
                      ]}
                    />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="score" 
                      stackId="1" 
                      stroke="#f97316" 
                      fill="#f97316" 
                      fillOpacity={0.3}
                      name="Score"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="timeSpent" 
                      stackId="2" 
                      stroke="#8b5cf6" 
                      fill="#8b5cf6" 
                      fillOpacity={0.3}
                      name="Time Spent (min)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Best Performances</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {performanceData
                      .sort((a, b) => b.score - a.score)
                      .slice(0, 5)
                      .map((test, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                              index === 0 ? 'bg-yellow-100 text-yellow-800' :
                              index === 1 ? 'bg-gray-100 text-gray-800' :
                              index === 2 ? 'bg-orange-100 text-orange-800' :
                              'bg-blue-100 text-blue-800'
                            }`}>
                              {index + 1}
                            </div>
                            <div>
                              <div className="font-medium">{test.testName}</div>
                              <div className="text-sm text-gray-600">
                                {new Date(test.date).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          <Badge className="bg-green-100 text-green-800">
                            {test.score}%
                          </Badge>
                        </div>
                      ))
                    }
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Time Efficiency</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {performanceData
                      .sort((a, b) => a.timeSpent - b.timeSpent)
                      .slice(0, 5)
                      .map((test, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <Clock className="h-4 w-4 text-blue-600" />
                            <div>
                              <div className="font-medium">{test.testName}</div>
                              <div className="text-sm text-gray-600">
                                Score: {test.score}%
                              </div>
                            </div>
                          </div>
                          <Badge variant="outline">
                            {test.timeSpent}min
                          </Badge>
                        </div>
                      ))
                    }
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="skills" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Skills Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={categoryData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="category" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip formatter={(value: any) => [`${value}%`, 'Average Score']} />
                      <Bar dataKey="score" fill="#f97316" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Skill Improvement</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {categoryData.map((skill, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{skill.category}</span>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-600">{skill.score}%</span>
                            <Badge variant={skill.improvement > 10 ? 'default' : 'secondary'}>
                              +{skill.improvement}%
                            </Badge>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-orange-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${skill.score}%` }}
                          ></div>
                        </div>
                        <div className="text-xs text-gray-600">
                          {skill.tests} tests completed
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Skill Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <Award className="h-5 w-5 text-green-600" />
                      <span className="font-medium text-green-800">Strengths</span>
                    </div>
                    <ul className="space-y-1 text-sm text-green-700">
                      <li>• Reading comprehension (88%)</li>
                      <li>• Listening skills (85%)</li>
                      <li>• Vocabulary usage</li>
                    </ul>
                  </div>
                  
                  <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <Target className="h-5 w-5 text-yellow-600" />
                      <span className="font-medium text-yellow-800">Areas to Improve</span>
                    </div>
                    <ul className="space-y-1 text-sm text-yellow-700">
                      <li>• Speaking fluency (79%)</li>
                      <li>• Writing structure (82%)</li>
                      <li>• Grammar accuracy</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyProgress}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis yAxisId="left" orientation="left" domain={[0, 100]} />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Bar yAxisId="left" dataKey="score" fill="#f97316" name="Average Score (%)" />
                    <Bar yAxisId="right" dataKey="tests" fill="#8b5cf6" name="Tests Completed" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Weekly Study Pattern</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={timeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis yAxisId="left" orientation="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Line 
                      yAxisId="left"
                      type="monotone" 
                      dataKey="averageScore" 
                      stroke="#f97316" 
                      strokeWidth={3}
                      name="Average Score (%)"
                    />
                    <Line 
                      yAxisId="right"
                      type="monotone" 
                      dataKey="studyHours" 
                      stroke="#8b5cf6" 
                      strokeWidth={3}
                      name="Study Hours"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Study Consistency</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600 mb-2">85%</div>
                    <div className="text-sm text-gray-600">Days with study activity</div>
                    <div className="mt-4 flex justify-center">
                      <div className="grid grid-cols-7 gap-1">
                        {Array.from({ length: 28 }, (_, i) => (
                          <div 
                            key={i} 
                            className={`w-3 h-3 rounded-sm ${
                              Math.random() > 0.15 ? 'bg-green-500' : 'bg-gray-200'
                            }`}
                          ></div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Peak Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">96%</div>
                    <div className="text-sm text-gray-600">Highest score achieved</div>
                    <div className="mt-4 text-xs text-gray-500">
                      TOEFL Speaking - Jan 22
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Goal Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600 mb-2">92%</div>
                    <div className="text-sm text-gray-600">Towards 95% target</div>
                    <div className="mt-4">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-purple-600 h-2 rounded-full" style={{ width: '92%' }}></div>
                      </div>
                    </div>
                  </div>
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