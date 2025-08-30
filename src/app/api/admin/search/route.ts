import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { connectToDatabase } from '@/lib/mongodb'
import User from '@/models/User'
import Test from '@/models/Test'
import Message from '@/models/Message'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !['admin', 'moderator'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Unauthorized access' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')
    
    if (!query || query.length < 2) {
      return NextResponse.json(
        { error: 'Query must be at least 2 characters long' },
        { status: 400 }
      )
    }

    await connectToDatabase()

    const searchRegex = new RegExp(query, 'i')
    const results = []

    const [users, tests, messages] = await Promise.all([
      User.find({
        $or: [
          { name: searchRegex },
          { email: searchRegex }
        ]
      }).limit(10).lean(),
      
      Test.find({
        $or: [
          { title: searchRegex },
          { description: searchRegex },
          { category: searchRegex }
        ]
      }).populate('createdBy', 'name email').limit(10).lean(),
      
      Message.find({
        $or: [
          { content: searchRegex },
          { subject: searchRegex }
        ]
      }).populate('sender', 'name email').populate('recipient', 'name email').limit(10).lean()
    ])

    users.forEach(user => {
      results.push({
        id: user._id.toString(),
        title: user.name,
        description: user.email,
        type: 'user',
        url: `/admin/users?search=${encodeURIComponent(user.email)}`,
        metadata: {
          role: user.role,
          status: user.isActive ? 'active' : 'inactive'
        }
      })
    })

    tests.forEach(test => {
      results.push({
        id: test._id.toString(),
        title: test.title,
        description: test.description || 'No description available',
        type: 'test',
        url: `/admin/tests?search=${encodeURIComponent(test.title)}`,
        metadata: {
          category: test.category,
          status: test.status,
          date: new Date(test.createdAt).toLocaleDateString()
        }
      })
    })

    messages.forEach(message => {
      results.push({
        id: message._id.toString(),
        title: message.subject || 'No subject',
        description: message.content.substring(0, 100) + (message.content.length > 100 ? '...' : ''),
        type: 'message',
        url: `/admin/messages?id=${message._id}`,
        metadata: {
          date: new Date(message.createdAt).toLocaleDateString()
        }
      })
    })

    results.sort((a, b) => {
      const aRelevance = calculateRelevance(query, a.title, a.description)
      const bRelevance = calculateRelevance(query, b.title, b.description)
      return bRelevance - aRelevance
    })

    return NextResponse.json({
      results: results.slice(0, 20),
      total: results.length
    })

  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

function calculateRelevance(query: string, title: string, description: string): number {
  const queryLower = query.toLowerCase()
  const titleLower = title.toLowerCase()
  const descriptionLower = description.toLowerCase()
  
  let score = 0
  
  if (titleLower.includes(queryLower)) {
    score += titleLower.startsWith(queryLower) ? 10 : 5
  }
  
  if (descriptionLower.includes(queryLower)) {
    score += 2
  }
  
  const titleWords = titleLower.split(' ')
  const queryWords = queryLower.split(' ')
  
  queryWords.forEach(queryWord => {
    titleWords.forEach(titleWord => {
      if (titleWord.startsWith(queryWord)) {
        score += 3
      }
    })
  })
  
  return score
}