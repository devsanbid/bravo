'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Database, 
  Download, 
  Upload, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  RefreshCw,
  Settings,
  Calendar
} from 'lucide-react'

interface BackupRecord {
  id: string
  name: string
  type: 'full' | 'incremental' | 'database' | 'files'
  size: string
  status: 'completed' | 'in_progress' | 'failed' | 'scheduled'
  createdAt: string
  duration: string
  downloadUrl?: string
}

interface BackupSettings {
  autoBackup: boolean
  frequency: 'daily' | 'weekly' | 'monthly'
  retentionDays: number
  includeFiles: boolean
  includeDatabase: boolean
  compression: boolean
}

export default function AdminBackup() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [backups, setBackups] = useState<BackupRecord[]>([])
  const [settings, setSettings] = useState<BackupSettings>({
    autoBackup: true,
    frequency: 'daily',
    retentionDays: 30,
    includeFiles: true,
    includeDatabase: true,
    compression: true
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [backupInProgress, setBackupInProgress] = useState(false)
  const [restoreInProgress, setRestoreInProgress] = useState(false)

  useEffect(() => {
    if (status === 'loading') return
    
    if (!session) {
      router.push('/auth/signin')
      return
    }

    if (session.user.role !== 'ADMIN') {
      router.push('/dashboard')
      return
    }

    fetchBackups()
    fetchSettings()
  }, [session, status, router])

  const fetchBackups = async () => {
    try {
      const response = await fetch('/api/admin/backup')
      if (!response.ok) throw new Error('Failed to fetch backups')
      const data = await response.json()
      setBackups(data.backups || [])
    } catch (err) {
      setError('Failed to load backup data')
    } finally {
      setLoading(false)
    }
  }

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/admin/backup/settings')
      if (!response.ok) throw new Error('Failed to fetch settings')
      const data = await response.json()
      setSettings(data.settings || settings)
    } catch (err) {
      console.error('Failed to load backup settings:', err)
    }
  }

  const createBackup = async (type: 'full' | 'incremental' | 'database' | 'files') => {
    setBackupInProgress(true)
    try {
      const response = await fetch('/api/admin/backup/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      })
      if (!response.ok) throw new Error('Failed to create backup')
      await fetchBackups()
    } catch (err) {
      setError('Failed to create backup')
    } finally {
      setBackupInProgress(false)
    }
  }

  const restoreBackup = async (backupId: string) => {
    if (!confirm('Are you sure you want to restore this backup? This action cannot be undone.')) {
      return
    }
    
    setRestoreInProgress(true)
    try {
      const response = await fetch(`/api/admin/backup/${backupId}/restore`, {
        method: 'POST'
      })
      if (!response.ok) throw new Error('Failed to restore backup')
      alert('Backup restored successfully')
    } catch (err) {
      setError('Failed to restore backup')
    } finally {
      setRestoreInProgress(false)
    }
  }

  const updateSettings = async () => {
    try {
      const response = await fetch('/api/admin/backup/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      })
      if (!response.ok) throw new Error('Failed to update settings')
      alert('Settings updated successfully')
    } catch (err) {
      setError('Failed to update settings')
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />
      case 'in_progress': return <RefreshCw className="h-4 w-4 animate-spin" />
      case 'failed': return <XCircle className="h-4 w-4" />
      case 'scheduled': return <Clock className="h-4 w-4" />
      default: return <AlertTriangle className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600'
      case 'in_progress': return 'text-blue-600'
      case 'failed': return 'text-red-600'
      case 'scheduled': return 'text-yellow-600'
      default: return 'text-gray-600'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
        <XCircle className="h-12 w-12 text-red-500" />
        <p className="text-lg font-medium text-red-600">{error}</p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Backup & Restore</h1>
        <p className="text-gray-600 mt-2">Manage system backups and data recovery</p>
      </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <Button 
                onClick={() => createBackup('full')} 
                disabled={backupInProgress}
                className="w-full"
              >
                <Database className="h-4 w-4 mr-2" />
                Full Backup
              </Button>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <Button 
                onClick={() => createBackup('incremental')} 
                disabled={backupInProgress}
                variant="outline"
                className="w-full"
              >
                <Upload className="h-4 w-4 mr-2" />
                Incremental
              </Button>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <Button 
                onClick={() => createBackup('database')} 
                disabled={backupInProgress}
                variant="outline"
                className="w-full"
              >
                <Database className="h-4 w-4 mr-2" />
                Database Only
              </Button>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <Button 
                onClick={() => createBackup('files')} 
                disabled={backupInProgress}
                variant="outline"
                className="w-full"
              >
                <Upload className="h-4 w-4 mr-2" />
                Files Only
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Backup History</CardTitle>
                <CardDescription>Recent backup operations and their status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {backups.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">No backups found</p>
                  ) : (
                    backups.map((backup) => (
                      <div key={backup.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className={`p-2 rounded-full ${getStatusColor(backup.status)}`}>
                            {getStatusIcon(backup.status)}
                          </div>
                          <div>
                            <h4 className="font-medium">{backup.name}</h4>
                            <p className="text-sm text-gray-600">
                              {backup.type} • {backup.size} • {backup.createdAt}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant={backup.status === 'completed' ? 'default' : 
                                        backup.status === 'failed' ? 'destructive' : 'secondary'}>
                            {backup.status}
                          </Badge>
                          {backup.status === 'completed' && (
                            <div className="flex space-x-2">
                              <Button size="sm" variant="outline" asChild>
                                <a href={backup.downloadUrl} download>
                                  <Download className="h-4 w-4" />
                                </a>
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => restoreBackup(backup.id)}
                                disabled={restoreInProgress}
                              >
                                <RefreshCw className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Settings className="h-5 w-5 mr-2" />
                  Backup Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Backup Frequency</Label>
                  <Select 
                    value={settings.frequency} 
                    onValueChange={(value: 'daily' | 'weekly' | 'monthly') => 
                      setSettings({...settings, frequency: value})
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label>Retention Period (days)</Label>
                  <Input 
                    type="number" 
                    value={settings.retentionDays}
                    onChange={(e) => setSettings({...settings, retentionDays: parseInt(e.target.value)})}
                  />
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <input 
                      type="checkbox" 
                      id="autoBackup"
                      checked={settings.autoBackup}
                      onChange={(e) => setSettings({...settings, autoBackup: e.target.checked})}
                    />
                    <Label htmlFor="autoBackup">Enable automatic backups</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input 
                      type="checkbox" 
                      id="includeFiles"
                      checked={settings.includeFiles}
                      onChange={(e) => setSettings({...settings, includeFiles: e.target.checked})}
                    />
                    <Label htmlFor="includeFiles">Include files</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input 
                      type="checkbox" 
                      id="includeDatabase"
                      checked={settings.includeDatabase}
                      onChange={(e) => setSettings({...settings, includeDatabase: e.target.checked})}
                    />
                    <Label htmlFor="includeDatabase">Include database</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input 
                      type="checkbox" 
                      id="compression"
                      checked={settings.compression}
                      onChange={(e) => setSettings({...settings, compression: e.target.checked})}
                    />
                    <Label htmlFor="compression">Enable compression</Label>
                  </div>
                </div>
                
                <Button onClick={updateSettings} className="w-full">
                  Save Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
    </div>
  )
}