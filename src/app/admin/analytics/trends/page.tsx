'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts'
import {
  TrendingUp,
  TrendingDown,
  Users,
  FileText,
  Calendar,
  Download,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react'

const mockTrendsData = {
  userGrowth: [
    { month: 'Jan', users: 850, newUsers: 120 },
    { month: 'Feb', users: 920, newUsers: 140 },
    { month: 'Mar', users: 1050, newUsers: 180 },
    { month: 'Apr', users: 1180, newUsers: 160 },
    { month: 'May', users: 1320, newUsers: 200 },
    { month: 'Jun', users: 1450, newUsers: 180 }
  ],
  testTrends: [
    { month: 'Jan', ielts: 45, pte: 32, gre: 18, sat: 12 },
    { month: 'Feb', ielts: 52, pte: 38, gre: 22, sat: 15 },
    { month: 'Mar', ielts: 48, pte: 42, gre: 25, sat: 18 },
    { month: 'Apr', ielts: 58, pte: 45, gre: 28, sat: 20 },
    { month: 'May', ielts: 62, pte: 48, gre: 30, sat: 22 },
    { month: 'Jun', ielts: 65, pte: 52, gre: 32, sat: 25 }
  ],
  performanceTrends: [
    { month: 'Jan', avgScore: 78.2, passRate: 82.5 },
    { month: 'Feb', avgScore: 79.8, passRate: 84.2 },
    { month: 'Mar', avgScore: 81.2, passRate: 86.1 },
    { month: 'Apr', avgScore: 82.5, passRate: 87.8 },
    { month: 'May', avgScore: 83.1, passRate: 89.2 },
    { month: 'Jun', avgScore: 84.3, passRate: 90.5 }
  ],
  weeklyEngagement: [
    { week: 'Week 1', sessions: 1250, avgDuration: 45 },
    { week: 'Week 2', sessions: 1380, avgDuration: 48 },
    { week: 'Week 3', sessions: 1420, avgDuration: 52 },
    { week: 'Week 4', sessions: 1580, avgDuration: 55 }
  ]
}

export default function AnalyticsTrendsPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [data, setData] = useState(mockTrendsData)
  const [activeTab, setActiveTab] = useState('users')

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1000)
    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Analytics Trends</h1>
            <p className="text-muted-foreground">Track performance trends and growth patterns</p>
          </div>
        </div>
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-gray-200 rounded w-full"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics Trends</h1>
          <p className="text-muted-foreground">Track performance trends and growth patterns</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            Last 6 months
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">User Growth</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+24.8%</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+180 users</span> this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Test Volume</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+18.5%</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+42 tests</span> vs last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+6.2%</div>
            <p className="text-xs text-muted-foreground">
              Average score improvement
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Engagement</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+12.3%</div>
            <p className="text-xs text-muted-foreground">
              Session duration increase
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="users">User Trends</TabsTrigger>
          <TabsTrigger value="tests">Test Trends</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="engagement">Engagement</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>User Growth Trends</CardTitle>
              <CardDescription>
                Total users and new registrations over the past 6 months
              </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={data.userGrowth}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area 
                    type="monotone" 
                    dataKey="users" 
                    stackId="1" 
                    stroke="#f97316" 
                    fill="#f97316" 
                    fillOpacity={0.6}
                    name="Total Users"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="newUsers" 
                    stackId="2" 
                    stroke="#8b5cf6" 
                    fill="#8b5cf6" 
                    fillOpacity={0.6}
                    name="New Users"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tests" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Test Type Trends</CardTitle>
              <CardDescription>
                Distribution of test types taken over time
              </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={data.testTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="ielts" stroke="#f97316" strokeWidth={2} name="IELTS" />
                  <Line type="monotone" dataKey="pte" stroke="#8b5cf6" strokeWidth={2} name="PTE" />
                  <Line type="monotone" dataKey="gre" stroke="#06b6d4" strokeWidth={2} name="GRE" />
                  <Line type="monotone" dataKey="sat" stroke="#10b981" strokeWidth={2} name="SAT" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance Trends</CardTitle>
              <CardDescription>
                Average scores and pass rates over time
              </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={data.performanceTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="avgScore" 
                    stroke="#f97316" 
                    strokeWidth={2} 
                    name="Average Score"
                  />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="passRate" 
                    stroke="#8b5cf6" 
                    strokeWidth={2} 
                    name="Pass Rate (%)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="engagement" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Engagement</CardTitle>
              <CardDescription>
                User sessions and average session duration
              </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={data.weeklyEngagement}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Bar yAxisId="left" dataKey="sessions" fill="#f97316" name="Sessions" />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="avgDuration" 
                    stroke="#8b5cf6" 
                    strokeWidth={2} 
                    name="Avg Duration (min)"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Growth Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Best performing month</span>
              <Badge variant="secondary">May 2024</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Fastest growing test</span>
              <Badge className="bg-orange-100 text-orange-800">IELTS</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">User retention</span>
              <span className="text-sm font-medium text-green-600">87.3%</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Performance Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Score improvement</span>
              <span className="text-sm font-medium text-green-600">+6.1 points</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Pass rate trend</span>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Top score category</span>
              <Badge className="bg-purple-100 text-purple-800">Reading</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Engagement Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Peak activity day</span>
              <Badge variant="secondary">Friday</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Session growth</span>
              <span className="text-sm font-medium text-green-600">+26.4%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Avg session time</span>
              <span className="text-sm font-medium">55 minutes</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}