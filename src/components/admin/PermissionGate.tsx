'use client'

import { usePermissions, UserRole } from '@/hooks/usePermissions'
import { ReactNode } from 'react'

interface PermissionGateProps {
  children: ReactNode
  resource: string
  action?: 'create' | 'read' | 'update' | 'delete' | 'manage'
  requiredRole?: UserRole
  fallback?: ReactNode
  inverse?: boolean
}

export default function PermissionGate({
  children,
  resource,
  action = 'read',
  requiredRole,
  fallback = null,
  inverse = false
}: PermissionGateProps) {
  const { hasPermission, userRole } = usePermissions()
  
  let hasAccess = hasPermission(resource, action)
  
  if (requiredRole) {
    hasAccess = hasAccess && userRole === requiredRole
  }
  
  if (inverse) {
    hasAccess = !hasAccess
  }
  
  return hasAccess ? <>{children}</> : <>{fallback}</>
}