'use client'

import { useSession } from 'next-auth/react'
import { useMemo } from 'react'

export type UserRole = 'admin' | 'moderator' | 'student'

export interface Permission {
  resource: string
  action: 'create' | 'read' | 'update' | 'delete' | 'manage'
}

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    { resource: 'users', action: 'manage' },
    { resource: 'tests', action: 'manage' },
    { resource: 'dashboard', action: 'read' },
    { resource: 'analytics', action: 'read' },
    { resource: 'settings', action: 'manage' },
    { resource: 'roles', action: 'manage' },
    { resource: 'system', action: 'manage' }
  ],
  moderator: [
    { resource: 'users', action: 'read' },
    { resource: 'users', action: 'update' },
    { resource: 'tests', action: 'manage' },
    { resource: 'dashboard', action: 'read' },
    { resource: 'analytics', action: 'read' },
    { resource: 'settings', action: 'read' }
  ],
  student: [
    { resource: 'tests', action: 'read' },
    { resource: 'profile', action: 'update' }
  ]
}

export function usePermissions() {
  const { data: session } = useSession()
  
  const userRole = useMemo(() => {
    return (session?.user as any)?.role as UserRole || 'student'
  }, [session])
  
  const permissions = useMemo(() => {
    return ROLE_PERMISSIONS[userRole] || []
  }, [userRole])
  
  const hasPermission = (resource: string, action: Permission['action']) => {
    return permissions.some(permission => 
      permission.resource === resource && 
      (permission.action === action || permission.action === 'manage')
    )
  }
  
  const canAccess = (resource: string) => {
    return permissions.some(permission => permission.resource === resource)
  }
  
  const isAdmin = userRole === 'admin'
  const isModerator = userRole === 'moderator'
  const isStudent = userRole === 'student'
  
  return {
    userRole,
    permissions,
    hasPermission,
    canAccess,
    isAdmin,
    isModerator,
    isStudent
  }
}