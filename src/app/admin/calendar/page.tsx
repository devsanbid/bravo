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
  Calendar as CalendarIcon,
  Clock,
  Plus,
  Search,
  Filter,
  Users,
  BookOpen,
  AlertCircle,
  CheckCircle,
  Edit,
  Trash2,
  Eye,
  MapPin,
  Video,
  User
} from 'lucide-react'

const mockEvents = [
  {
    id: '1',
    title: 'IELTS Speaking Test Session',
    type: 'test',
    date: '2024-01-20',
    time: '09:00',
    duration: '2 hours',
    location: 'Room A-101',
    instructor: 'Sarah Johnson',
    participants: 15,
    maxParticipants: 20,
    status: 'scheduled',
    description: 'IELTS Speaking test session for intermediate level students',
    isOnline: false
  },
  {
    id: '2',
    title: 'TOEFL Writing Workshop',
    type: 'workshop',
    date: '2024-01-20',
    time: '14:00',
    duration: '3 hours',
    location: 'Online',
    instructor: 'Mike Chen',
    participants: 25,
    maxParticipants: 30,
    status: 'scheduled',
    description: 'Comprehensive TOEFL writing strategies and practice',
    isOnline: true
  },
  {
    id: '3',
    title: 'PTE Academic Mock Test',
    type: 'test',
    date: '2024-01-21',
    time: '10:00',
    duration: '3 hours',
    location: 'Computer Lab B',
    instructor: 'Lisa Wang',
    participants: 12,
    maxParticipants: 15,
    status: 'scheduled',
    description: 'Full-length PTE Academic practice test with immediate feedback',
    isOnline: false
  },
  {
    id: '4',
    title: 'English Grammar Masterclass',
    type: 'class',
    date: '2024-01-22',
    time: '16:00',
    duration: '2 hours',
    location: 'Room C-205',
    instructor: 'David Brown',
    participants: 30,
    maxParticipants: 35,
    status: 'scheduled',
    description: 'Advanced grammar concepts for test preparation',
    isOnline: false
  },
  {
    id: '5',
    title: 'IELTS Reading Strategies',
    type: 'workshop',
    date: '2024-01-23',
    time: '11:00',
    duration: '2.5 hours',
    location: 'Online',
    instructor: 'Emma Davis',
    participants: 20,
    maxParticipants: 25,
    status: 'scheduled',
    description: 'Effective reading techniques for IELTS success',
    isOnline: true
  },
  {
    id: '6',
    title: 'Staff Training: New Assessment Tools',
    type: 'meeting',
    date: '2024-01-24',
    time: '13:00',
    duration: '1.5 hours',
    location: 'Conference Room',
    instructor: 'Admin Team',
    participants: 8,
    maxParticipants: 10,
    status: 'scheduled',
    description: 'Training session for new digital assessment platform',
    isOnline: false
  },
  {
    id: '7',
    title: 'TOEFL Listening Practice',
    type: 'class',
    date: '2024-01-25',
    time: '15:30',
    duration: '2 hours',
    location: 'Audio Lab',
    instructor: 'Jennifer Lee',
    participants: 18,
    maxParticipants: 20,
    status: 'scheduled',
    description: 'Intensive TOEFL listening comprehension practice',
    isOnline: false
  },
  {
    id: '8',
    title: 'Monthly Progress Review',
    type: 'meeting',
    date: '2024-01-26',
    time: '09:30',
    duration: '1 hour',
    location: 'Online',
    instructor: 'Management Team',
    participants: 12,
    maxParticipants: 15,
    status: 'scheduled',
    description: 'Monthly review of student progress and institutional metrics',
    isOnline: true
  }
]

const getEventTypeColor = (type) => {
  switch (type) {
    case 'test':
      return 'bg-red-100 text-red-800'
    case 'workshop':
      return 'bg-blue-100 text-blue-800'
    case 'class':
      return 'bg-green-100 text-green-800'
    case 'meeting':
      return 'bg-purple-100 text-purple-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const getEventTypeIcon = (type) => {
  switch (type) {
    case 'test':
      return <BookOpen className="h-4 w-4" />
    case 'workshop':
      return <Users className="h-4 w-4" />
    case 'class':
      return <User className="h-4 w-4" />
    case 'meeting':
      return <AlertCircle className="h-4 w-4" />
    default:
      return <CalendarIcon className="h-4 w-4" />
  }
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  })
}

export default function CalendarPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [events, setEvents] = useState(mockEvents)
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('all')
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1000)
    return () => clearTimeout(timer)
  }, [])

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.instructor.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.location.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = typeFilter === 'all' || event.type === typeFilter
    
    return matchesSearch && matchesType
  })

  const upcomingEvents = filteredEvents.filter(event => new Date(event.date) >= new Date())
  const todayEvents = filteredEvents.filter(event => {
    const today = new Date().toISOString().split('T')[0]
    return event.date === today
  })

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
            <p className="text-muted-foreground">Manage events, classes, and schedules</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
          <p className="text-muted-foreground">Manage events, classes, and schedules</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Event
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create New Event</DialogTitle>
              <DialogDescription>
                Schedule a new class, test, workshop, or meeting.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="title" className="text-right">
                  Title
                </Label>
                <Input id="title" className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="type" className="text-right">
                  Type
                </Label>
                <Select>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="test">Test</SelectItem>
                    <SelectItem value="workshop">Workshop</SelectItem>
                    <SelectItem value="class">Class</SelectItem>
                    <SelectItem value="meeting">Meeting</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="date" className="text-right">
                  Date
                </Label>
                <Input id="date" type="date" className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="time" className="text-right">
                  Time
                </Label>
                <Input id="time" type="time" className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="location" className="text-right">
                  Location
                </Label>
                <Input id="location" className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="description" className="text-right">
                  Description
                </Label>
                <Textarea id="description" className="col-span-3" />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Create Event</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Events</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayEvents.length}</div>
            <p className="text-xs text-muted-foreground">
              {todayEvents.reduce((sum, event) => sum + event.participants, 0)} total participants
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingEvents.length}</div>
            <p className="text-xs text-muted-foreground">
              Next 7 days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Participants</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{events.reduce((sum, event) => sum + event.participants, 0)}</div>
            <p className="text-xs text-muted-foreground">
              Across all events
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Capacity Utilization</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round((events.reduce((sum, event) => sum + event.participants, 0) / 
                         events.reduce((sum, event) => sum + event.maxParticipants, 0)) * 100)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Average utilization
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="list" className="space-y-4">
        <TabsList>
          <TabsTrigger value="list">Event List</TabsTrigger>
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
          <TabsTrigger value="schedule">Daily Schedule</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>All Events</CardTitle>
              <CardDescription>
                Manage and view all scheduled events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Search className="h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search events..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="max-w-sm"
                    />
                  </div>
                  
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Event Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="test">Tests</SelectItem>
                      <SelectItem value="workshop">Workshops</SelectItem>
                      <SelectItem value="class">Classes</SelectItem>
                      <SelectItem value="meeting">Meetings</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-4">
                  {filteredEvents.map((event) => (
                    <div key={event.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <Badge className={getEventTypeColor(event.type)}>
                              {getEventTypeIcon(event.type)}
                              <span className="ml-1 capitalize">{event.type}</span>
                            </Badge>
                            <h3 className="font-semibold text-lg">{event.title}</h3>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <CalendarIcon className="h-4 w-4" />
                              {formatDate(event.date)}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {event.time} ({event.duration})
                            </div>
                            <div className="flex items-center gap-1">
                              {event.isOnline ? <Video className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
                              {event.location}
                            </div>
                            <div className="flex items-center gap-1">
                              <User className="h-4 w-4" />
                              {event.instructor}
                            </div>
                          </div>
                          
                          <p className="text-sm text-muted-foreground">{event.description}</p>
                          
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1 text-sm">
                              <Users className="h-4 w-4" />
                              {event.participants}/{event.maxParticipants} participants
                            </div>
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${(event.participants / event.maxParticipants) * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="h-4 w-4" />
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

        <TabsContent value="calendar" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Calendar View</CardTitle>
              <CardDescription>
                Visual calendar representation of all events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <CalendarIcon className="h-12 w-12 mx-auto mb-4" />
                <p>Calendar view component would be implemented here</p>
                <p className="text-sm">Integration with a calendar library like react-big-calendar</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Today's Schedule</CardTitle>
              <CardDescription>
                Detailed view of today's events and activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {todayEvents.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Clock className="h-8 w-8 mx-auto mb-2" />
                    <p>No events scheduled for today</p>
                  </div>
                ) : (
                  todayEvents.map((event) => (
                    <div key={event.id} className="flex items-center gap-4 p-4 border rounded-lg">
                      <div className="text-center">
                        <div className="text-lg font-semibold">{event.time}</div>
                        <div className="text-sm text-muted-foreground">{event.duration}</div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge className={getEventTypeColor(event.type)}>
                            {getEventTypeIcon(event.type)}
                            <span className="ml-1 capitalize">{event.type}</span>
                          </Badge>
                          <h4 className="font-medium">{event.title}</h4>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {event.location} • {event.instructor} • {event.participants} participants
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}