'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'

import ProtectedRoute from '@/components/admin/ProtectedRoute'
import LineChart from '@/components/admin/charts/LineChart'
import BarChart from '@/components/admin/charts/BarChart'
import DonutChart from '@/components/admin/charts/DonutChart'
import {
  Users,
  FileText,
  TrendingUp,
  Activity,
  BarChart3,
  PieChart,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react'
import { PageLoading, CardLoading, ErrorState } from '@/components/admin/LoadingStates'
import { cn } from '@/lib/utils'

interface DashboardStats {
  totalUsers: number
  activeUsers: number
  totalTests: number
  completedTests: number
  averageScore: number
  passRate: number
  userGrowth: number
  testGrowth: number
}

interface RecentActivity {
  id: string
  type: 'user_registered' | 'test_completed' | 'test_created' | 'user_login'
  user: string
  action: string
  time: string
  status: 'success' | 'warning' | 'error'
}

interface TestPerformance {
  testName: string
  attempts: number
  averageScore: number
  passRate: number
  trend: 'up' | 'down' | 'stable'
}

const mockStats: DashboardStats = {
  totalUsers: 1234,
  activeUsers: 892,
  totalTests: 45,
  completedTests: 1567,
  averageScore: 78.5,
  passRate: 72.3,
  userGrowth: 12.5,
  testGrowth: 8.2
}

const mockRecentActivity: RecentActivity[] = [
  {
    id: '1',
    type: 'user_registered',
    user: 'John Doe',
    action: 'registered as a new user',
    time: '2 minutes ago',
    status: 'success'
  },
  {
    id: '2',
    type: 'test_completed',
    user: 'Jane Smith',
    action: 'completed JavaScript Fundamentals test',
    time: '5 minutes ago',
    status: 'success'
  },
  {
    id: '3',
    type: 'test_created',
    user: 'Admin User',
    action: 'created React Advanced Concepts test',
    time: '1 hour ago',
    status: 'success'
  },
  {
    id: '4',
    type: 'user_login',
    user: 'Mike Johnson',
    action: 'logged in from new device',
    time: '2 hours ago',
    status: 'warning'
  }
]

const mockTestPerformance: TestPerformance[] = [
  {
    testName: 'JavaScript Fundamentals',
    attempts: 234,
    averageScore: 82.5,
    passRate: 78.2,
    trend: 'up'
  },
  {
    testName: 'React Basics',
    attempts: 189,
    averageScore: 75.8,
    passRate: 71.4,
    trend: 'down'
  },
  {
    testName: 'Node.js Essentials',
    attempts: 156,
    averageScore: 79.3,
    passRate: 74.6,
    trend: 'up'
  },
  {
    testName: 'Database Design',
    attempts: 98,
    averageScore: 68.9,
    passRate: 62.8,
    trend: 'stable'
  }
]

const mockUserGrowthData = [
  { label: 'Jan', value: 850 },
  { label: 'Feb', value: 920 },
  { label: 'Mar', value: 1050 },
  { label: 'Apr', value: 1180 },
  { label: 'May', value: 1234 }
]

const mockTestCategoryData = [
  { label: 'JavaScript', value: 15, color: '#3B82F6' },
  { label: 'React', value: 12, color: '#10B981' },
  { label: 'Node.js', value: 8, color: '#F59E0B' },
  { label: 'Database', value: 6, color: '#EF4444' },
  { label: 'Other', value: 4, color: '#8B5CF6' }
]

const mockUserStatusData = [
  { label: 'Active', value: 892, color: '#10B981' },
  { label: 'Inactive', value: 234, color: '#6B7280' },
  { label: 'Pending', value: 108, color: '#F59E0B' }
]

const mockMonthlyTestsData = [
  { label: 'Jan', value: 45 },
  { label: 'Feb', value: 52 },
  { label: 'Mar', value: 38 },
  { label: 'Apr', value: 61 },
  { label: 'May', value: 73 }
]

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>(mockStats)
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>(mockRecentActivity)
  const [testPerformance, setTestPerformance] = useState<TestPerformance[]>(mockTestPerformance)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false)
    }, 1000)

    return () => clearTimeout(timer)
  }, [])

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'user_registered':
        return <Users className="h-4 w-4" />
      case 'test_completed':
        return <CheckCircle className="h-4 w-4" />
      case 'test_created':
        return <FileText className="h-4 w-4" />
      case 'user_login':
        return <Activity className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/20'
      case 'warning':
        return 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/20'
      case 'error':
        return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/20'
      default:
        return 'text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-900/20'
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <ArrowUpRight className="h-4 w-4 text-green-500" />
      case 'down':
        return <ArrowDownRight className="h-4 w-4 text-red-500" />
      default:
        return <div className="h-4 w-4" />
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <CardLoading key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CardLoading />
          <CardLoading />
        </div>
      </div>
    )
  }

  return (
    <ProtectedRoute resource="dashboard" action="read">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Users</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalUsers.toLocaleString()}</p>
                <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-1">
                  <ArrowUpRight className="h-3 w-3" />
                  +{stats.userGrowth}% from last month
                </p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Users</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.activeUsers.toLocaleString()}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {((stats.activeUsers / stats.totalUsers) * 100).toFixed(1)}% of total
                </p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <Activity className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Tests</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalTests}</p>
                <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-1">
                  <ArrowUpRight className="h-3 w-3" />
                  +{stats.testGrowth}% from last month
                </p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                <FileText className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Average Score</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.averageScore}%</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {stats.passRate}% pass rate
                </p>
              </div>
              <div className="p-3 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                <TrendingUp className="h-6 w-6 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Latest user actions and system events</p>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className={cn(
                      'p-2 rounded-lg',
                      getStatusColor(activity.status)
                    )}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {activity.user}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        {activity.action}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Test Performance</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Overview of test statistics and trends</p>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {testPerformance.map((test, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-gray-900 dark:text-white">{test.testName}</h4>
                        {getTrendIcon(test.trend)}
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {test.attempts} attempts
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {test.averageScore}% avg
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {test.passRate}% pass
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">User Growth</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Monthly user registration trends</p>
            </div>
            <div className="p-6">
              <LineChart 
                data={mockUserGrowthData} 
                height={200}
                color="#3B82F6"
                showDots={true}
                showGrid={true}
              />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Test Categories</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Distribution of tests by category</p>
            </div>
            <div className="p-6">
              <DonutChart 
                data={mockTestCategoryData}
                size={200}
                innerRadius={60}
                showLabels={true}
                showPercentages={true}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Monthly Test Creation</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Tests created per month</p>
            </div>
            <div className="p-6">
              <BarChart 
                data={mockMonthlyTestsData}
                height={200}
                showValues={true}
                showGrid={true}
              />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">User Status Distribution</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Current user activity status</p>
            </div>
            <div className="p-6">
              <DonutChart 
                data={mockUserStatusData}
                size={200}
                innerRadius={50}
                showLabels={true}
                showPercentages={true}
              />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Quick Actions</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Common administrative tasks</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors">
                <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <div className="text-left">
                  <p className="font-medium text-blue-900 dark:text-blue-100">Add New User</p>
                  <p className="text-sm text-blue-600 dark:text-blue-400">Create user account</p>
                </div>
              </button>
              
              <button className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors">
                <FileText className="h-5 w-5 text-green-600 dark:text-green-400" />
                <div className="text-left">
                  <p className="font-medium text-green-900 dark:text-green-100">Create Test</p>
                  <p className="text-sm text-green-600 dark:text-green-400">Add new assessment</p>
                </div>
              </button>
              
              <button className="flex items-center gap-3 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors">
                <BarChart3 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                <div className="text-left">
                  <p className="font-medium text-purple-900 dark:text-purple-100">View Reports</p>
                  <p className="text-sm text-purple-600 dark:text-purple-400">Analytics dashboard</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}