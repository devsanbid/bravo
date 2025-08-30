'use client'

import { useSession } from 'next-auth/react'
import { usePermissions, UserRole } from '@/hooks/usePermissions'
import { ReactNode } from 'react'
import { AlertCircle, Lock } from 'lucide-react'

interface ProtectedRouteProps {
  children: ReactNode
  resource: string
  action?: 'create' | 'read' | 'update' | 'delete' | 'manage'
  requiredRole?: UserRole
  fallback?: ReactNode
}

export default function ProtectedRoute({
  children,
  resource,
  action = 'read',
  requiredRole,
  fallback
}: ProtectedRouteProps) {
  const { data: session, status } = useSession()
  const { hasPermission, userRole } = usePermissions()
  
  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }
  
  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
        <Lock className="h-16 w-16 text-gray-400 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Authentication Required
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-center">
          Please sign in to access this page.
        </p>
      </div>
    )
  }
  
  if (requiredRole && userRole !== requiredRole) {
    return fallback || (
      <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
        <AlertCircle className="h-16 w-16 text-red-400 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Access Denied
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-center">
          You need {requiredRole} privileges to access this page.
        </p>
      </div>
    )
  }
  
  if (!hasPermission(resource, action)) {
    return fallback || (
      <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
        <AlertCircle className="h-16 w-16 text-red-400 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Insufficient Permissions
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-center">
          You don't have permission to {action} {resource}.
        </p>
      </div>
    )
  }
  
  return <>{children}</>
}