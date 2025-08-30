declare global {
  var mongoose: {
    conn: any
    promise: any
  } | undefined

  namespace NodeJS {
    interface Global {
      mongoose: {
        conn: any
        promise: any
      } | undefined
    }
  }
}

export interface User {
  _id: string
  name: string
  email: string
  password: string
  role: 'student' | 'moderator' | 'admin'
  profileImage?: string
  country?: string
  phone?: string
  dateOfBirth?: Date
  createdAt: Date
  updatedAt: Date
}

export interface Test {
  _id: string
  title: string
  description: string
  category: 'ielts' | 'toefl' | 'pte' | 'duolingo' | 'general'
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  duration: number
  totalQuestions: number
  passingScore: number
  isActive: boolean
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

export interface Question {
  _id: string
  testId: string
  type: 'multiple-choice' | 'true-false' | 'fill-blank' | 'essay' | 'listening' | 'reading'
  question: string
  options?: string[]
  correctAnswer: string | string[]
  explanation?: string
  points: number
  audioUrl?: string
  imageUrl?: string
  order: number
  createdAt: Date
  updatedAt: Date
}

export interface TestResult {
  _id: string
  userId: string
  testId: string
  answers: {
    questionId: string
    answer: string | string[]
    isCorrect: boolean
    points: number
  }[]
  totalScore: number
  percentage: number
  timeSpent: number
  status: 'completed' | 'in-progress' | 'abandoned'
  startedAt: Date
  completedAt?: Date
  createdAt: Date
  updatedAt: Date
}

export interface Message {
  _id: string
  senderId: string
  receiverId: string
  content: string
  type: 'text' | 'image' | 'file'
  fileUrl?: string
  fileName?: string
  isRead: boolean
  createdAt: Date
  updatedAt: Date
}

export interface GalleryPost {
  _id: string
  title: string
  description: string
  imageUrl: string
  category: 'success-story' | 'achievement' | 'event' | 'testimonial'
  studentName?: string
  studentCountry?: string
  score?: string
  university?: string
  isPublished: boolean
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

export interface DashboardStats {
  totalStudents: number
  totalTests: number
  totalTestsTaken: number
  averageScore: number
  recentActivity: {
    type: 'test_completed' | 'user_registered' | 'message_sent'
    description: string
    timestamp: Date
  }[]
}

export interface TestSession {
  testId: string
  userId: string
  currentQuestionIndex: number
  answers: Record<string, string | string[]>
  timeRemaining: number
  startedAt: Date
}