'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import AdminSidebar from './AdminSidebar'
import AdminHeader from './AdminHeader'
import ErrorBoundary from './ErrorBoundary'
import { PageLoading } from './LoadingStates'
import { usePermissions } from '@/hooks/usePermissions'
import { cn } from '@/lib/utils'

interface AdminLayoutProps {
  children: React.ReactNode
  title?: string
  description?: string
}

export default function AdminLayout({ children, title, description }: AdminLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mounted, setMounted] = useState(false)
  const { data: session, status } = useSession()
  const { canAccess, userRole } = usePermissions()
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (status === 'loading') return
    
    if (!session || !canAccess('dashboard')) {
      router.push('/auth/signin')
      return
    }
  }, [session, status, canAccess, router])

  if (!mounted || status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <PageLoading title="Loading Admin Panel" description="Please wait while we prepare your dashboard" />
      </div>
    )
  }

  if (!session || !canAccess('dashboard')) {
    return null
  }

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
        <AdminSidebar 
          userRole={userRole}
          onCollapse={setSidebarCollapsed}
        />
        
        <div className="flex-1 flex flex-col min-w-0">
          <AdminHeader 
            user={session.user}
            title={title}
            description={description}
          />
          
          <main className="flex-1 p-4 lg:p-6 overflow-auto">
            <div className="max-w-7xl mx-auto">
              {children}
            </div>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}