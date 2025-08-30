'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { usePermissions } from '@/hooks/usePermissions'
import { cn } from '@/lib/utils'
import {
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  LayoutDashboard,
  Users,
  FileText,
  BarChart3,
  Shield,
  Search,
  Activity,
  TrendingUp,
  PieChart,
  Calendar,
  MessageSquare,
  LogOut
} from 'lucide-react'

interface MenuItem {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  href?: string
  children?: MenuItem[]
  badge?: string
  resource?: string
  action?: 'create' | 'read' | 'update' | 'delete' | 'manage'
}

const menuItems: MenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    href: '/admin',
    resource: 'dashboard',
    action: 'read'
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: BarChart3,
    resource: 'analytics',
    action: 'read',
    children: [
      {
        id: 'overview',
        label: 'Overview',
        icon: Activity,
        href: '/admin/analytics/overview',
        resource: 'analytics',
        action: 'read'
      },
      {
        id: 'trends',
        label: 'Trends',
        icon: TrendingUp,
        href: '/admin/analytics/trends',
        resource: 'analytics',
        action: 'read'
      },
      {
        id: 'reports',
        label: 'Reports',
        icon: PieChart,
        href: '/admin/analytics/reports',
        resource: 'analytics',
        action: 'read'
      }
    ]
  },
  {    id: 'users',    label: 'User Management',    icon: Users,    href: '/admin/users',    resource: 'users',    action: 'read'  },
  {
    id: 'tests',
    label: 'Test Management',
    icon: FileText,
    href: '/admin/tests',
    resource: 'tests',
    action: 'read'
  },
  {
    id: 'messages',
    label: 'Messages',
    icon: MessageSquare,
    href: '/admin/messages',
    badge: '12',
    resource: 'messages',
    action: 'read'
  },
  {
    id: 'calendar',
    label: 'Calendar',
    icon: Calendar,
    href: '/admin/calendar',
    resource: 'calendar',
    action: 'read'
  },
  {
    id: 'security',
    label: 'Security',
    icon: Shield,
    resource: 'system',
    action: 'manage',
    children: [
      {
        id: 'permissions',
        label: 'Permissions',
        icon: Shield,
        href: '/admin/security/permissions',
        resource: 'roles',
        action: 'manage'
      },
      {
        id: 'audit-logs',
        label: 'Audit Logs',
        icon: Activity,
        href: '/admin/security/audit',
        resource: 'system',
        action: 'read'
      }
    ]
  }
]

interface AdminSidebarProps {
  userRole?: string
  onCollapse?: (collapsed: boolean) => void
}

export default function AdminSidebar({ userRole = 'admin', onCollapse }: AdminSidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [expandedItems, setExpandedItems] = useState<string[]>(['users'])
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const pathname = usePathname()
  const { hasPermission } = usePermissions()

  const toggleCollapse = () => {
    const newCollapsed = !isCollapsed
    setIsCollapsed(newCollapsed)
    onCollapse?.(newCollapsed)
    if (newCollapsed) {
      setExpandedItems([])
    }
  }

  const toggleExpanded = (itemId: string) => {
    if (isCollapsed) return
    
    setExpandedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    )
  }

  const toggleMobile = () => {
    setIsMobileOpen(!isMobileOpen)
  }

  const filterMenuByPermissions = (items: MenuItem[]): MenuItem[] => {
    return items.filter(item => {
      if (!item.resource || hasPermission(item.resource, item.action || 'read')) {
        if (item.children) {
          item.children = filterMenuByPermissions(item.children)
        }
        return true
      }
      return false
    })
  }

  const filteredMenuItems = filterMenuByPermissions(menuItems)

  const renderMenuItem = (item: MenuItem, level = 0) => {
    const isExpanded = expandedItems.includes(item.id)
    const hasChildren = item.children && item.children.length > 0
    const isActive = pathname === item.href || (hasChildren && item.children?.some(child => pathname === child.href))

    return (
      <div key={item.id} className="mb-1">
        {item.href ? (
          <Link
            href={item.href}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group',
              level > 0 && 'ml-6 pl-6 border-l border-gray-200 dark:border-gray-700',
              isActive
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                : 'text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800',
              isCollapsed && level === 0 && 'justify-center px-2'
            )}
            onClick={() => setIsMobileOpen(false)}
          >
            <item.icon className={cn('h-5 w-5 flex-shrink-0', isActive && 'text-blue-600 dark:text-blue-400')} />
            {!isCollapsed && (
              <>
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </>
            )}
          </Link>
        ) : (
          <button
            onClick={() => toggleExpanded(item.id)}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group',
              level > 0 && 'ml-6 pl-6 border-l border-gray-200 dark:border-gray-700',
              isActive
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                : 'text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800',
              isCollapsed && level === 0 && 'justify-center px-2'
            )}
          >
            <item.icon className={cn('h-5 w-5 flex-shrink-0', isActive && 'text-blue-600 dark:text-blue-400')} />
            {!isCollapsed && (
              <>
                <span className="flex-1 text-left">{item.label}</span>
                {item.badge && (
                  <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full mr-2">
                    {item.badge}
                  </span>
                )}
                {hasChildren && (
                  <ChevronDown className={cn(
                    'h-4 w-4 transition-transform duration-200',
                    isExpanded && 'rotate-180'
                  )} />
                )}
              </>
            )}
          </button>
        )}
        
        {hasChildren && isExpanded && !isCollapsed && (
          <div className="mt-1 space-y-1">
            {item.children?.map(child => renderMenuItem(child, level + 1))}
          </div>
        )}
      </div>
    )
  }

  return (
    <>
      <button
        onClick={toggleMobile}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700"
      >
        {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      <div className={cn(
        'bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 flex-shrink-0',
        'fixed inset-y-0 left-0 z-40 lg:relative lg:translate-x-0',
        isCollapsed ? 'w-16' : 'w-64',
        isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        <div className="flex flex-col h-full">
          <div className={cn(
            'flex items-center gap-3 p-4 border-b border-gray-200 dark:border-gray-700',
            isCollapsed && 'justify-center'
          )}>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">A</span>
            </div>
            {!isCollapsed && (
              <div className="flex-1">
                <h1 className="font-bold text-lg text-gray-900 dark:text-white">Admin Panel</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">Management System</p>
              </div>
            )}
            <button
              onClick={toggleCollapse}
              className="hidden lg:flex p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <ChevronRight className={cn(
                'h-4 w-4 transition-transform duration-200',
                isCollapsed && 'rotate-180'
              )} />
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {filteredMenuItems.map(item => renderMenuItem(item))}
          </nav>

          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <button className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 transition-all duration-200',
              isCollapsed && 'justify-center px-2'
            )}>
              <LogOut className="h-5 w-5 flex-shrink-0" />
              {!isCollapsed && <span>Logout</span>}
            </button>
          </div>
        </div>
      </div>

      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={toggleMobile}
        />
      )}
    </>
  )
}