'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  Home,
  BookOpen,
  BarChart3,
  MessageSquare,
  Calendar,
  Trophy,
  Settings,
  LogOut,
  User,
  Menu,
  ChevronLeft,
  ChevronRight,
  Bell,
  HelpCircle
} from 'lucide-react'

interface SidebarProps {
  className?: string
}

const navigation = [
  {
    name: 'Dashboard',
    href: '/student/dashboard',
    icon: Home,
    description: 'Overview and statistics'
  },
  {
    name: 'Tests',
    href: '/student/tests',
    icon: BookOpen,
    description: 'Take practice tests'
  },
  {
    name: 'Results',
    href: '/student/results',
    icon: Trophy,
    description: 'View test results'
  },
  {
    name: 'Analytics',
    href: '/student/analytics',
    icon: BarChart3,
    description: 'Performance insights'
  },
  {
    name: 'Messages',
    href: '/student/messages',
    icon: MessageSquare,
    description: 'Chat with instructors'
  },
  {
    name: 'Schedule',
    href: '/student/schedule',
    icon: Calendar,
    description: 'Study schedule'
  }
]

const quickActions = [
  {
    name: 'Gallery',
    href: '/gallery',
    icon: Trophy,
    description: 'Success stories'
  },
  {
    name: 'Help',
    href: '/help',
    icon: HelpCircle,
    description: 'Get support'
  }
]

export function StudentSidebar({ className }: SidebarProps) {
  const { data: session } = useSession()
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const handleSignOut = () => {
    signOut({ callbackUrl: '/auth/login' })
  }

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-4 border-b">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">B</span>
          </div>
          {(!isCollapsed || isMobile) && (
            <span className="font-bold text-lg bg-gradient-to-r from-orange-500 to-purple-600 bg-clip-text text-transparent">
              Bravo
            </span>
          )}
        </div>
        {!isMobile && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="h-8 w-8 p-0"
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <div className="px-3 mb-4">
          <div className="flex items-center space-x-3 p-3 rounded-lg bg-gradient-to-r from-orange-50 to-purple-50 border border-orange-200">
            <Avatar className="h-10 w-10">
              <AvatarImage src={session?.user?.image || ''} />
              <AvatarFallback className="bg-gradient-to-r from-orange-500 to-purple-600 text-white">
                {session?.user?.name?.charAt(0) || 'S'}
              </AvatarFallback>
            </Avatar>
            {(!isCollapsed || isMobile) && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {session?.user?.name || 'Student'}
                </p>
                <Badge variant="secondary" className="text-xs">
                  Student
                </Badge>
              </div>
            )}
          </div>
        </div>

        <nav className="space-y-1 px-3">
          <div className="space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => isMobile && setIsMobileOpen(false)}
                  className={cn(
                    'group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                    isActive
                      ? 'bg-gradient-to-r from-orange-500 to-purple-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                  )}
                >
                  <item.icon
                    className={cn(
                      'flex-shrink-0 h-5 w-5',
                      isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-500'
                    )}
                  />
                  {(!isCollapsed || isMobile) && (
                    <span className="ml-3 truncate">{item.name}</span>
                  )}
                  {(!isCollapsed || isMobile) && isActive && (
                    <div className="ml-auto h-2 w-2 bg-white rounded-full" />
                  )}
                </Link>
              )
            })}
          </div>

          {(!isCollapsed || isMobile) && (
            <>
              <Separator className="my-4" />
              <div className="space-y-1">
                <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Quick Actions
                </p>
                {quickActions.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => isMobile && setIsMobileOpen(false)}
                    className="group flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                  >
                    <item.icon className="flex-shrink-0 h-5 w-5 text-gray-400 group-hover:text-gray-500" />
                    <span className="ml-3 truncate">{item.name}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </nav>
      </div>

      <div className="border-t p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className={cn(
                'w-full justify-start h-auto p-2',
                isCollapsed && !isMobile ? 'justify-center' : ''
              )}
            >
              <div className="flex items-center space-x-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={session?.user?.image || ''} />
                  <AvatarFallback className="bg-gradient-to-r from-orange-500 to-purple-600 text-white text-xs">
                    {session?.user?.name?.charAt(0) || 'S'}
                  </AvatarFallback>
                </Avatar>
                {(!isCollapsed || isMobile) && (
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {session?.user?.name || 'Student'}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {session?.user?.email}
                    </p>
                  </div>
                )}
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/student/profile" className="flex items-center">
                <User className="mr-2 h-4 w-4" />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/student/settings" className="flex items-center">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/student/notifications" className="flex items-center">
                <Bell className="mr-2 h-4 w-4" />
                Notifications
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut} className="text-red-600">
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )

  return (
    <>
      <div
        className={cn(
          'hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:z-50 lg:bg-white lg:border-r lg:border-gray-200 transition-all duration-300',
          isCollapsed ? 'lg:w-16' : 'lg:w-64',
          className
        )}
      >
        <SidebarContent />
      </div>

      <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden fixed top-4 left-4 z-40 h-10 w-10 p-0 bg-white border border-gray-200 shadow-sm"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-64">
          <SidebarContent isMobile />
        </SheetContent>
      </Sheet>
    </>
  )
}

export default StudentSidebar