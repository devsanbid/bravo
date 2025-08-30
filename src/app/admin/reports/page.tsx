'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  Download,
  FileText,
  Calendar,
  Users,
  BookOpen,
  BarChart3,
  TrendingUp,
  Clock,
  Filter,
  RefreshCw,
  Eye,
  Trash2
} from 'lucide-react'

interface Report {
  id: string
  name: string
  type: 'user_activity' | 'test_performance' | 'system_usage' | 'financial' | 'custom'
  description: string
  status: 'generating' | 'completed' | 'failed'
  createdAt: string
  completedAt?: string
  fileSize?: number
  downloadUrl?: string
  parameters: {
    dateRange: {
      start: string
      end: string
    }
    filters?: Record<string, any>
  }
}

interface ReportTemplate {
  id: string
  name: string
  type: string
  description: string
  icon: any
  defaultParameters: Record<string, any>
}

export default function AdminReportsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [generating, setGenerating] = useState<string | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null)
  const [reportParams, setReportParams] = useState({
    startDate: '',
    endDate: '',
    reportType: '',
    filters: {}
  })

  const reportTemplates: ReportTemplate[] = [
    {
      id: 'user_activity',
      name: 'User Activity Report',
      type: 'user_activity',
      description: 'Comprehensive analysis of user engagement, login patterns, and activity trends',
      icon: Users,
      defaultParameters: {
        includeLoginHistory: true,
        includeTestActivity: true,
        groupByRole: true
      }
    },
    {
      id: 'test_performance',
      name: 'Test Performance Report',
      type: 'test_performance',
      description: 'Detailed insights into test completion rates, scores, and performance metrics',
      icon: BookOpen,
      defaultParameters: {
        includeScoreDistribution: true,
        includeCompletionRates: true,
        groupByCategory: true
      }
    },
    {
      id: 'system_usage',
      name: 'System Usage Report',
      type: 'system_usage',
      description: 'Platform utilization statistics, peak usage times, and resource consumption',
      icon: BarChart3,
      defaultParameters: {
        includeResponseTimes: true,
        includeErrorRates: true,
        includePeakUsage: true
      }
    },
    {
      id: 'financial',
      name: 'Financial Report',
      type: 'financial',
      description: 'Revenue analysis, subscription metrics, and financial performance indicators',
      icon: TrendingUp,
      defaultParameters: {
        includeRevenue: true,
        includeSubscriptions: true,
        includeCosts: true
      }
    }
  ]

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
    
    fetchReports()
  }, [session, status, router])

  const fetchReports = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/admin/reports')
      if (!response.ok) {
        throw new Error('Failed to fetch reports')
      }
      
      const data = await response.json()
      setReports(data.reports)
    } catch (error) {
      console.error('Error fetching reports:', error)
      setError('Failed to load reports')
    } finally {
      setLoading(false)
    }
  }

  const generateReport = async (template: ReportTemplate) => {
    if (!reportParams.startDate || !reportParams.endDate) {
      alert('Please select start and end dates')
      return
    }

    try {
      setGenerating(template.id)
      
      const response = await fetch('/api/admin/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          type: template.type,
          name: template.name,
          parameters: {
            dateRange: {
              start: reportParams.startDate,
              end: reportParams.endDate
            },
            ...template.defaultParameters,
            ...reportParams.filters
          }
        })
      })
      
      if (!response.ok) {
        throw new Error('Failed to generate report')
      }
      
      const data = await response.json()
      setReports(prev => [data.report, ...prev])
      setSelectedTemplate(null)
      setReportParams({ startDate: '', endDate: '', reportType: '', filters: {} })
    } catch (error) {
      console.error('Error generating report:', error)
      alert('Failed to generate report')
    } finally {
      setGenerating(null)
    }
  }

  const downloadReport = async (report: Report) => {
    if (!report.downloadUrl) return
    
    try {
      const response = await fetch(report.downloadUrl)
      if (!response.ok) throw new Error('Download failed')
      
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${report.name.replace(/\s+/g, '_')}_${new Date(report.createdAt).toISOString().split('T')[0]}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Error downloading report:', error)
      alert('Failed to download report')
    }
  }

  const deleteReport = async (reportId: string) => {
    if (!confirm('Are you sure you want to delete this report?')) return
    
    try {
      const response = await fetch(`/api/admin/reports/${reportId}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) {
        throw new Error('Failed to delete report')
      }
      
      setReports(prev => prev.filter(r => r.id !== reportId))
    } catch (error) {
      console.error('Error deleting report:', error)
      alert('Failed to delete report')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'generating': return 'bg-yellow-100 text-yellow-800'
      case 'failed': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'N/A'
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'user_activity': return Users
      case 'test_performance': return BookOpen
      case 'system_usage': return BarChart3
      case 'financial': return TrendingUp
      default: return FileText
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
            <CardTitle className="text-red-600">Error Loading Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={fetchReports} className="w-full">
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!session || session.user.role !== 'admin') {
    return null
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={() => router.push('/admin/dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Dashboard
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
            <p className="text-gray-600">Generate and manage system reports</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={fetchReports}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Generate New Report</CardTitle>
                <CardDescription>
                  Select a report template and configure parameters
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Date Range</label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="date"
                      value={reportParams.startDate}
                      onChange={(e) => setReportParams(prev => ({ ...prev, startDate: e.target.value }))}
                      placeholder="Start Date"
                    />
                    <Input
                      type="date"
                      value={reportParams.endDate}
                      onChange={(e) => setReportParams(prev => ({ ...prev, endDate: e.target.value }))}
                      placeholder="End Date"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Report Templates</label>
                  <div className="space-y-2">
                    {reportTemplates.map((template) => {
                      const IconComponent = template.icon
                      return (
                        <div
                          key={template.id}
                          className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                            selectedTemplate?.id === template.id
                              ? 'border-orange-500 bg-orange-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setSelectedTemplate(template)}
                        >
                          <div className="flex items-start space-x-3">
                            <IconComponent className="h-5 w-5 text-gray-600 mt-0.5" />
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-medium text-gray-900">{template.name}</h4>
                              <p className="text-xs text-gray-600 mt-1">{template.description}</p>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {selectedTemplate && (
                  <Button
                    onClick={() => generateReport(selectedTemplate)}
                    disabled={generating === selectedTemplate.id}
                    className="w-full"
                  >
                    {generating === selectedTemplate.id ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <FileText className="h-4 w-4 mr-2" />
                        Generate Report
                      </>
                    )}
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Generated Reports</CardTitle>
                <CardDescription>
                  {reports.length} reports available
                </CardDescription>
              </CardHeader>
              <CardContent>
                {reports.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No reports generated</h3>
                    <p className="text-gray-600 mb-4">
                      Generate your first report using the templates on the left
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reports.map((report) => {
                      const IconComponent = getTypeIcon(report.type)
                      return (
                        <div key={report.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start space-x-3 flex-1">
                              <IconComponent className="h-5 w-5 text-gray-600 mt-0.5" />
                              <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-medium text-gray-900">{report.name}</h4>
                                <p className="text-xs text-gray-600 mt-1">{report.description}</p>
                                <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                                  <div className="flex items-center">
                                    <Calendar className="h-3 w-3 mr-1" />
                                    {new Date(report.createdAt).toLocaleDateString()}
                                  </div>
                                  {report.fileSize && (
                                    <div className="flex items-center">
                                      <FileText className="h-3 w-3 mr-1" />
                                      {formatFileSize(report.fileSize)}
                                    </div>
                                  )}
                                  <div className="flex items-center">
                                    <Clock className="h-3 w-3 mr-1" />
                                    {report.parameters.dateRange.start} to {report.parameters.dateRange.end}
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2 ml-4">
                              <Badge className={getStatusColor(report.status)}>
                                {report.status}
                              </Badge>
                              {report.status === 'completed' && report.downloadUrl && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => downloadReport(report)}
                                >
                                  <Download className="h-4 w-4" />
                                </Button>
                              )}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => deleteReport(report.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      )
                    })}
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