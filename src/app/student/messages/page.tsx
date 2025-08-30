'use client'

import { useState, useRef, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { StudentLayout } from '@/components/layout/StudentLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Send,
  Paperclip,
  Search,
  MoreVertical,
  Phone,
  Video,
  Info,
  Smile,
  Image as ImageIcon,
  File,
  Clock,
  CheckCheck,
  MessageCircle,
  Users,
  Plus
} from 'lucide-react'
import { format } from 'date-fns'

interface Message {
  id: string
  content: string
  senderId: string
  senderName: string
  senderRole: string
  receiverId: string
  timestamp: Date
  type: 'text' | 'file' | 'image'
  fileUrl?: string
  fileName?: string
  isRead: boolean
}

interface Conversation {
  id: string
  participantId: string
  participantName: string
  participantRole: string
  participantAvatar?: string
  lastMessage?: Message
  unreadCount: number
  isOnline: boolean
  lastSeen?: Date
}

export default function MessagesPage() {
  const { data: session } = useSession()
  const [loading, setLoading] = useState(false)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [isConnected, setIsConnected] = useState(true)
  const [typingUsers, setTypingUsers] = useState<string[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const mockConversations: Conversation[] = [
    {
      id: 'conv-1',
      participantId: 'mod-1',
      participantName: 'Sarah Johnson',
      participantRole: 'moderator',
      participantAvatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20teacher%20avatar%20friendly%20smile&image_size=square',
      lastMessage: {
        id: 'msg-1',
        content: 'Great job on your recent IELTS practice test! Your reading score has improved significantly.',
        senderId: 'mod-1',
        senderName: 'Sarah Johnson',
        senderRole: 'moderator',
        receiverId: session?.user?.id || '',
        timestamp: new Date('2024-01-22T14:30:00'),
        type: 'text',
        isRead: false
      },
      unreadCount: 2,
      isOnline: true
    },
    {
      id: 'conv-2',
      participantId: 'mod-2',
      participantName: 'Michael Chen',
      participantRole: 'moderator',
      participantAvatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20male%20teacher%20avatar%20friendly%20smile&image_size=square',
      lastMessage: {
        id: 'msg-2',
        content: 'I\'ve uploaded the speaking practice materials you requested.',
        senderId: 'mod-2',
        senderName: 'Michael Chen',
        senderRole: 'moderator',
        receiverId: session?.user?.id || '',
        timestamp: new Date('2024-01-21T16:45:00'),
        type: 'text',
        isRead: true
      },
      unreadCount: 0,
      isOnline: false,
      lastSeen: new Date('2024-01-22T09:15:00')
    },
    {
      id: 'conv-3',
      participantId: 'mod-3',
      participantName: 'Emma Wilson',
      participantRole: 'moderator',
      participantAvatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20counselor%20avatar%20warm%20smile&image_size=square',
      lastMessage: {
        id: 'msg-3',
        content: 'Let\'s schedule a session to discuss your university application strategy.',
        senderId: 'mod-3',
        senderName: 'Emma Wilson',
        senderRole: 'moderator',
        receiverId: session?.user?.id || '',
        timestamp: new Date('2024-01-20T11:20:00'),
        type: 'text',
        isRead: true
      },
      unreadCount: 0,
      isOnline: true
    }
  ]

  const mockMessages: Message[] = [
    {
      id: 'msg-1',
      content: 'Hi! I have some questions about the IELTS writing section.',
      senderId: session?.user?.id || '',
      senderName: session?.user?.name || '',
      senderRole: 'student',
      receiverId: 'mod-1',
      timestamp: new Date('2024-01-22T10:00:00'),
      type: 'text',
      isRead: true
    },
    {
      id: 'msg-2',
      content: 'Of course! I\'d be happy to help. What specific areas are you struggling with?',
      senderId: 'mod-1',
      senderName: 'Sarah Johnson',
      senderRole: 'moderator',
      receiverId: session?.user?.id || '',
      timestamp: new Date('2024-01-22T10:05:00'),
      type: 'text',
      isRead: true
    },
    {
      id: 'msg-3',
      content: 'I\'m having trouble with task 2 essays, especially organizing my ideas and meeting the word count.',
      senderId: session?.user?.id || '',
      senderName: session?.user?.name || '',
      senderRole: 'student',
      receiverId: 'mod-1',
      timestamp: new Date('2024-01-22T10:10:00'),
      type: 'text',
      isRead: true
    },
    {
      id: 'msg-4',
      content: 'That\'s a common challenge! Let me share some strategies that can help you structure your essays more effectively.',
      senderId: 'mod-1',
      senderName: 'Sarah Johnson',
      senderRole: 'moderator',
      receiverId: session?.user?.id || '',
      timestamp: new Date('2024-01-22T10:15:00'),
      type: 'text',
      isRead: true
    },
    {
      id: 'msg-5',
      content: 'Great job on your recent IELTS practice test! Your reading score has improved significantly.',
      senderId: 'mod-1',
      senderName: 'Sarah Johnson',
      senderRole: 'moderator',
      receiverId: session?.user?.id || '',
      timestamp: new Date('2024-01-22T14:30:00'),
      type: 'text',
      isRead: false
    },
    {
      id: 'msg-6',
      content: 'I\'ve also noticed improvement in your vocabulary usage. Keep up the excellent work!',
      senderId: 'mod-1',
      senderName: 'Sarah Johnson',
      senderRole: 'moderator',
      receiverId: session?.user?.id || '',
      timestamp: new Date('2024-01-22T14:32:00'),
      type: 'text',
      isRead: false
    }
  ]

  useEffect(() => {
    setConversations(mockConversations)
    setSelectedConversation(mockConversations[0])
    setMessages(mockMessages)
  }, [])



  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return

    const message: Message = {
      id: `msg-${Date.now()}`,
      content: newMessage,
      senderId: session?.user?.id || '',
      senderName: session?.user?.name || '',
      senderRole: 'student',
      receiverId: selectedConversation.participantId,
      timestamp: new Date(),
      type: 'text',
      isRead: false
    }

    setMessages(prev => [...prev, message])
    setNewMessage('')
    scrollToBottom()
  }

  const handleTyping = (value: string) => {
    setNewMessage(value)
  }

  const filteredConversations = conversations.filter(conv =>
    conv.participantName.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const formatMessageTime = (timestamp: Date) => {
    const now = new Date()
    const messageDate = new Date(timestamp)
    const diffInHours = (now.getTime() - messageDate.getTime()) / (1000 * 60 * 60)
    
    if (diffInHours < 24) {
      return format(messageDate, 'HH:mm')
    } else if (diffInHours < 168) {
      return format(messageDate, 'EEE')
    } else {
      return format(messageDate, 'MMM dd')
    }
  }

  return (
    <StudentLayout>
      <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
              <p className="text-gray-600">Connect with your mentors and get guidance</p>
            </div>
            
            <div className="flex items-center space-x-2">
              <Badge variant={isConnected ? 'default' : 'secondary'} className="flex items-center space-x-1">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-200px)]">
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Conversations</CardTitle>
                <Button size="sm" variant="outline">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[500px]">
                <div className="space-y-1">
                  {filteredConversations.map((conversation) => (
                    <div
                      key={conversation.id}
                      onClick={() => setSelectedConversation(conversation)}
                      className={`p-3 cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedConversation?.id === conversation.id ? 'bg-orange-50 border-r-2 border-orange-500' : ''
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={conversation.participantAvatar} />
                            <AvatarFallback>
                              {conversation.participantName.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          {conversation.isOnline && (
                            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {conversation.participantName}
                            </p>
                            <div className="flex items-center space-x-1">
                              {conversation.lastMessage && (
                                <span className="text-xs text-gray-500">
                                  {formatMessageTime(conversation.lastMessage.timestamp)}
                                </span>
                              )}
                              {conversation.unreadCount > 0 && (
                                <Badge className="bg-orange-500 text-white text-xs px-1.5 py-0.5 min-w-[20px] h-5">
                                  {conversation.unreadCount}
                                </Badge>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between mt-1">
                            <p className="text-sm text-gray-600 truncate">
                              {conversation.lastMessage?.content || 'No messages yet'}
                            </p>
                          </div>
                          
                          <div className="flex items-center mt-1">
                            <Badge variant="outline" className="text-xs">
                              {conversation.participantRole}
                            </Badge>
                            {!conversation.isOnline && conversation.lastSeen && (
                              <span className="text-xs text-gray-400 ml-2">
                                Last seen {formatMessageTime(conversation.lastSeen)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          <Card className="lg:col-span-3">
            {selectedConversation ? (
              <>
                <CardHeader className="pb-3 border-b">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={selectedConversation.participantAvatar} />
                          <AvatarFallback>
                            {selectedConversation.participantName.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        {selectedConversation.isOnline && (
                          <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                        )}
                      </div>
                      
                      <div>
                        <h3 className="font-medium text-gray-900">
                          {selectedConversation.participantName}
                        </h3>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="text-xs">
                            {selectedConversation.participantRole}
                          </Badge>
                          <span className="text-sm text-gray-600">
                            {selectedConversation.isOnline ? 'Online' : `Last seen ${formatMessageTime(selectedConversation.lastSeen || new Date())}`}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button size="sm" variant="outline">
                        <Phone className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Video className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Info className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="p-0 flex flex-col h-[500px]">
                  <ScrollArea className="flex-1 p-4">
                    <div className="space-y-4">
                      {messages.map((message) => (
                        <div
                          key={message.id}
                          className={`flex ${message.senderId === session?.user?.id ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className={`max-w-[70%] ${message.senderId === session?.user?.id ? 'order-2' : 'order-1'}`}>
                            <div className={`rounded-lg px-4 py-2 ${
                              message.senderId === session?.user?.id
                                ? 'bg-orange-500 text-white'
                                : 'bg-gray-100 text-gray-900'
                            }`}>
                              <p className="text-sm">{message.content}</p>
                            </div>
                            
                            <div className={`flex items-center mt-1 space-x-1 text-xs text-gray-500 ${
                              message.senderId === session?.user?.id ? 'justify-end' : 'justify-start'
                            }`}>
                              <span>{format(new Date(message.timestamp), 'HH:mm')}</span>
                              {message.senderId === session?.user?.id && (
                                <CheckCheck className={`h-3 w-3 ${
                                  message.isRead ? 'text-blue-500' : 'text-gray-400'
                                }`} />
                              )}
                            </div>
                          </div>
                          
                          {message.senderId !== session?.user?.id && (
                            <Avatar className={`h-8 w-8 ${message.senderId === session?.user?.id ? 'order-1 mr-2' : 'order-2 ml-2'}`}>
                              <AvatarImage src={selectedConversation.participantAvatar} />
                              <AvatarFallback className="text-xs">
                                {selectedConversation.participantName.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                          )}
                        </div>
                      ))}
                      
                      {typingUsers.length > 0 && (
                        <div className="flex justify-start">
                          <div className="bg-gray-100 rounded-lg px-4 py-2">
                            <div className="flex items-center space-x-1">
                              <div className="flex space-x-1">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                              </div>
                              <span className="text-xs text-gray-500 ml-2">typing...</span>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      <div ref={messagesEndRef} />
                    </div>
                  </ScrollArea>
                  
                  <Separator />
                  
                  <div className="p-4">
                    <div className="flex items-center space-x-2">
                      <Button size="sm" variant="outline">
                        <Paperclip className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <ImageIcon className="h-4 w-4" />
                      </Button>
                      
                      <div className="flex-1 relative">
                        <Input
                          placeholder="Type your message..."
                          value={newMessage}
                          onChange={(e) => handleTyping(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                          className="pr-12"
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          className="absolute right-1 top-1/2 transform -translate-y-1/2"
                        >
                          <Smile className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <Button 
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim()}
                        className="bg-orange-500 hover:bg-orange-600"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </>
            ) : (
              <CardContent className="flex items-center justify-center h-[500px]">
                <div className="text-center">
                  <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a conversation</h3>
                  <p className="text-gray-600">Choose a conversation from the list to start messaging</p>
                </div>
              </CardContent>
            )}
          </Card>
        </div>
      </div>
      </div>
    </StudentLayout>
  )
}