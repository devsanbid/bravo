'use client'

import { ReactNode } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { StudentSidebar } from './StudentSidebar'
import { cn } from '@/lib/utils'

interface StudentLayoutProps {
  children: ReactNode
  className?: string
}

export function StudentLayout({ children, className }: StudentLayoutProps) {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/auth/login')
      return
    }
    if (session.user.role !== 'student') {
      router.push('/auth/login')
      return
    }
  }, [session, status, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!session || session.user.role !== 'student') {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <StudentSidebar />
      <div className="lg:pl-64">
        <main className={cn('min-h-screen', className)}>
          {children}
        </main>
      </div>
    </div>
  )
}

export default StudentLayout