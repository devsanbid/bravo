'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import {
  MessageSquare,
  Send,
  Search,
  Filter,
  Plus,
  Reply,
  Forward,
  Archive,
  Trash2,
  Star,
  Clock,
  User,
  Users,
  AlertCircle,
  CheckCircle,
  Eye,
  MoreHorizontal,
  Paperclip,
  Download
} from 'lucide-react'

const mockMessages = [
  {
    id: '1',
    subject: 'Test Schedule Inquiry',
    sender: 'john.student@email.com',
    senderName: 'John Smith',
    recipient: 'admin@bravo.com',
    timestamp: '2024-01-15 14:30:25',
    status: 'unread',
    priority: 'normal',
    category: 'inquiry',
    content: 'Hello, I would like to know about the upcoming IELTS test schedule. When will the next session be available for registration?',
    attachments: [],
    thread: [
      {
        id: '1-1',
        sender: 'john.student@email.com',
        content: 'Hello, I would like to know about the upcoming IELTS test schedule. When will the next session be available for registration?',
        timestamp: '2024-01-15 14:30:25'
      }
    ]
  },
  {
    id: '2',
    subject: 'Technical Issue with Test Platform',
    sender: 'sarah.student@email.com',
    senderName: 'Sarah Johnson',
    recipient: 'support@bravo.com',
    timestamp: '2024-01-15 13:45:12',
    status: 'read',
    priority: 'high',
    category: 'support',
    content: 'I am experiencing issues with the online test platform. The audio is not playing during the listening section.',
    attachments: [
      { name: 'screenshot.png', size: '245 KB' },
      { name: 'error_log.txt', size: '12 KB' }
    ],
    thread: [
      {
        id: '2-1',
        sender: 'sarah.student@email.com',
        content: 'I am experiencing issues with the online test platform. The audio is not playing during the listening section.',
        timestamp: '2024-01-15 13:45:12'
      },
      {
        id: '2-2',
        sender: 'support@bravo.com',
        content: 'Thank you for reporting this issue. Our technical team is investigating. Please try clearing your browser cache and try again.',
        timestamp: '2024-01-15 14:15:30'
      }
    ]
  },
  {
    id: '3',
    subject: 'Course Enrollment Request',
    sender: 'mike.student@email.com',
    senderName: 'Mike Chen',
    recipient: 'admissions@bravo.com',
    timestamp: '2024-01-15 12:20:45',
    status: 'read',
    priority: 'normal',
    category: 'enrollment',
    content: 'I would like to enroll in the TOEFL preparation course. Could you please provide information about the next available batch?',
    attachments: [],
    thread: [
      {
        id: '3-1',
        sender: 'mike.student@email.com',
        content: 'I would like to enroll in the TOEFL preparation course. Could you please provide information about the next available batch?',
        timestamp: '2024-01-15 12:20:45'
      }
    ]
  },
  {
    id: '4',
    subject: 'Score Report Request',
    sender: 'lisa.student@email.com',
    senderName: 'Lisa Wang',
    recipient: 'admin@bravo.com',
    timestamp: '2024-01-15 11:15:30',
    status: 'replied',
    priority: 'normal',
    category: 'inquiry',
    content: 'Could you please send me my detailed score report for the PTE test I took last week?',
    attachments: [],
    thread: [
      {
        id: '4-1',
        sender: 'lisa.student@email.com',
        content: 'Could you please send me my detailed score report for the PTE test I took last week?',
        timestamp: '2024-01-15 11:15:30'
      },
      {
        id: '4-2',
        sender: 'admin@bravo.com',
        content: 'Your score report has been sent to your registered email address. Please check your inbox and spam folder.',
        timestamp: '2024-01-15 11:45:15'
      }
    ]
  },
  {
    id: '5',
    subject: 'Feedback on Recent Test Experience',
    sender: 'david.student@email.com',
    senderName: 'David Brown',
    recipient: 'feedback@bravo.com',
    timestamp: '2024-01-15 10:30:00',
    status: 'read',
    priority: 'low',
    category: 'feedback',
    content: 'I wanted to share my positive experience with the recent IELTS mock test. The interface was user-friendly and the feedback was very helpful.',
    attachments: [],
    thread: [
      {
        id: '5-1',
        sender: 'david.student@email.com',
        content: 'I wanted to share my positive experience with the recent IELTS mock test. The interface was user-friendly and the feedback was very helpful.',
        timestamp: '2024-01-15 10:30:00'
      }
    ]
  },
  {
    id: '6',
    subject: 'Payment Issue - Course Fee',
    sender: 'emma.student@email.com',
    senderName: 'Emma Davis',
    recipient: 'billing@bravo.com',
    timestamp: '2024-01-15 09:45:20',
    status: 'unread',
    priority: 'high',
    category: 'billing',
    content: 'I made a payment for the IELTS preparation course but it shows as pending. Could you please check the status?',
    attachments: [
      { name: 'payment_receipt.pdf', size: '156 KB' }
    ],
    thread: [
      {
        id: '6-1',
        sender: 'emma.student@email.com',
        content: 'I made a payment for the IELTS preparation course but it shows as pending. Could you please check the status?',
        timestamp: '2024-01-15 09:45:20'
      }
    ]
  }
]

const getStatusColor = (status) => {
  switch (status) {
    case 'unread':
      return 'bg-blue-100 text-blue-800'
    case 'read':
      return 'bg-gray-100 text-gray-800'
    case 'replied':
      return 'bg-green-100 text-green-800'
    case 'archived':
      return 'bg-yellow-100 text-yellow-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const getPriorityColor = (priority) => {
  switch (priority) {
    case 'high':
      return 'bg-red-100 text-red-800'
    case 'normal':
      return 'bg-blue-100 text-blue-800'
    case 'low':
      return 'bg-green-100 text-green-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const getCategoryColor = (category) => {
  switch (category) {
    case 'inquiry':
      return 'bg-blue-100 text-blue-800'
    case 'support':
      return 'bg-red-100 text-red-800'
    case 'enrollment':
      return 'bg-green-100 text-green-800'
    case 'billing':
      return 'bg-yellow-100 text-yellow-800'
    case 'feedback':
      return 'bg-purple-100 text-purple-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const formatTimestamp = (timestamp) => {
  const date = new Date(timestamp)
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export default function MessagesPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [messages, setMessages] = useState(mockMessages)
  const [selectedMessage, setSelectedMessage] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [isComposeOpen, setIsComposeOpen] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1000)
    return () => clearTimeout(timer)
  }, [])

  const filteredMessages = messages.filter(message => {
    const matchesSearch = message.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.senderName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.content.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || message.status === statusFilter
    const matchesCategory = categoryFilter === 'all' || message.category === categoryFilter
    const matchesPriority = priorityFilter === 'all' || message.priority === priorityFilter
    
    return matchesSearch && matchesStatus && matchesCategory && matchesPriority
  })

  const unreadCount = messages.filter(m => m.status === 'unread').length
  const highPriorityCount = messages.filter(m => m.priority === 'high').length

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
            <p className="text-muted-foreground">Manage communications and support requests</p>
          </div>
        </div>
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-gray-200 rounded w-full"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
          <p className="text-muted-foreground">Manage communications and support requests</p>
        </div>
        <Dialog open={isComposeOpen} onOpenChange={setIsComposeOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Compose Message
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Compose New Message</DialogTitle>
              <DialogDescription>
                Send a message to students, instructors, or staff members.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="to" className="text-right">
                  To
                </Label>
                <Input id="to" placeholder="recipient@email.com" className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="subject" className="text-right">
                  Subject
                </Label>
                <Input id="subject" className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="priority" className="text-right">
                  Priority
                </Label>
                <Select>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="category" className="text-right">
                  Category
                </Label>
                <Select>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="inquiry">Inquiry</SelectItem>
                    <SelectItem value="support">Support</SelectItem>
                    <SelectItem value="enrollment">Enrollment</SelectItem>
                    <SelectItem value="billing">Billing</SelectItem>
                    <SelectItem value="feedback">Feedback</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="message" className="text-right">
                  Message
                </Label>
                <Textarea id="message" className="col-span-3" rows={6} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsComposeOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                <Send className="h-4 w-4 mr-2" />
                Send Message
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Messages</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{messages.length}</div>
            <p className="text-xs text-muted-foreground">
              All time
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unread Messages</CardTitle>
            <AlertCircle className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unreadCount}</div>
            <p className="text-xs text-muted-foreground">
              Require attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Priority</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{highPriorityCount}</div>
            <p className="text-xs text-muted-foreground">
              Urgent messages
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94%</div>
            <p className="text-xs text-muted-foreground">
              Last 30 days
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="inbox" className="space-y-4">
        <TabsList>
          <TabsTrigger value="inbox">Inbox</TabsTrigger>
          <TabsTrigger value="sent">Sent</TabsTrigger>
          <TabsTrigger value="archived">Archived</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="inbox" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Message Inbox</CardTitle>
              <CardDescription>
                Manage incoming messages and support requests
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Search className="h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search messages..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="max-w-sm"
                    />
                  </div>
                  
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="unread">Unread</SelectItem>
                      <SelectItem value="read">Read</SelectItem>
                      <SelectItem value="replied">Replied</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="inquiry">Inquiry</SelectItem>
                      <SelectItem value="support">Support</SelectItem>
                      <SelectItem value="enrollment">Enrollment</SelectItem>
                      <SelectItem value="billing">Billing</SelectItem>
                      <SelectItem value="feedback">Feedback</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priority</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  {filteredMessages.map((message) => (
                    <div 
                      key={message.id} 
                      className={`border rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
                        message.status === 'unread' ? 'bg-blue-50 border-blue-200' : ''
                      }`}
                      onClick={() => setSelectedMessage(message)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <Badge className={getStatusColor(message.status)}>
                                {message.status}
                              </Badge>
                              <Badge className={getPriorityColor(message.priority)}>
                                {message.priority}
                              </Badge>
                              <Badge className={getCategoryColor(message.category)}>
                                {message.category}
                              </Badge>
                            </div>
                            {message.attachments.length > 0 && (
                              <Paperclip className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <h3 className={`font-medium ${
                              message.status === 'unread' ? 'font-semibold' : ''
                            }`}>
                              {message.subject}
                            </h3>
                            <span className="text-sm text-muted-foreground">
                              {formatTimestamp(message.timestamp)}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <User className="h-4 w-4" />
                            <span>{message.senderName}</span>
                            <span>({message.sender})</span>
                          </div>
                          
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {message.content}
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-2 ml-4">
                          <Button variant="ghost" size="sm">
                            <Reply className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Forward className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Archive className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sent" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sent Messages</CardTitle>
              <CardDescription>
                View messages you have sent
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <Send className="h-12 w-12 mx-auto mb-4" />
                <p>Sent messages would be displayed here</p>
                <p className="text-sm">Messages sent from admin accounts</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="archived" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Archived Messages</CardTitle>
              <CardDescription>
                View archived messages and conversations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <Archive className="h-12 w-12 mx-auto mb-4" />
                <p>Archived messages would be displayed here</p>
                <p className="text-sm">Messages that have been archived for reference</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Message Templates</CardTitle>
              <CardDescription>
                Manage reusable message templates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-2">Test Schedule Notification</h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      Template for notifying students about upcoming test schedules
                    </p>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-1" />
                        Preview
                      </Button>
                      <Button variant="outline" size="sm">
                        Use Template
                      </Button>
                    </div>
                  </div>
                  
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-2">Technical Support Response</h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      Standard response template for technical support issues
                    </p>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-1" />
                        Preview
                      </Button>
                      <Button variant="outline" size="sm">
                        Use Template
                      </Button>
                    </div>
                  </div>
                  
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-2">Course Enrollment Confirmation</h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      Confirmation message for successful course enrollment
                    </p>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-1" />
                        Preview
                      </Button>
                      <Button variant="outline" size="sm">
                        Use Template
                      </Button>
                    </div>
                  </div>
                  
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-2">Score Report Delivery</h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      Template for sending test score reports to students
                    </p>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-1" />
                        Preview
                      </Button>
                      <Button variant="outline" size="sm">
                        Use Template
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="pt-4">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create New Template
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {selectedMessage && (
        <Dialog open={!!selectedMessage} onOpenChange={() => setSelectedMessage(null)}>
          <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedMessage.subject}</DialogTitle>
              <DialogDescription>
                Conversation with {selectedMessage.senderName}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={getStatusColor(selectedMessage.status)}>
                  {selectedMessage.status}
                </Badge>
                <Badge className={getPriorityColor(selectedMessage.priority)}>
                  {selectedMessage.priority}
                </Badge>
                <Badge className={getCategoryColor(selectedMessage.category)}>
                  {selectedMessage.category}
                </Badge>
              </div>
              
              {selectedMessage.attachments.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Attachments:</h4>
                  {selectedMessage.attachments.map((attachment, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <Paperclip className="h-4 w-4" />
                      <span>{attachment.name}</span>
                      <span className="text-muted-foreground">({attachment.size})</span>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="space-y-4">
                {selectedMessage.thread.map((message, index) => (
                  <div key={message.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span className="font-medium">{message.sender}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {formatTimestamp(message.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm">{message.content}</p>
                  </div>
                ))}
              </div>
              
              <div className="space-y-4 pt-4 border-t">
                <Textarea placeholder="Type your reply..." rows={4} />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      <Paperclip className="h-4 w-4 mr-1" />
                      Attach
                    </Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline">
                      Save Draft
                    </Button>
                    <Button>
                      <Send className="h-4 w-4 mr-2" />
                      Send Reply
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}