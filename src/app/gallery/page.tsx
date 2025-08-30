'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Search,
  Filter,
  Heart,
  Share2,
  Download,
  Eye,
  Calendar,
  MapPin,
  Award,
  GraduationCap,
  Users,
  Star,
  Play,
  Image as ImageIcon,
  Video,
  FileText
} from 'lucide-react'
import { format } from 'date-fns'

interface GalleryItem {
  id: string
  title: string
  description: string
  type: 'image' | 'video' | 'document'
  url: string
  thumbnailUrl: string
  category: 'achievement' | 'event' | 'testimonial' | 'graduation' | 'workshop'
  tags: string[]
  studentName?: string
  university?: string
  country?: string
  score?: string
  date: Date
  likes: number
  views: number
  isLiked: boolean
  featured: boolean
}

const mockGalleryItems: GalleryItem[] = [
  {
    id: '1',
    title: 'IELTS Band 8.5 Achievement',
    description: 'Congratulations to Sarah for achieving an outstanding IELTS score of 8.5! Her dedication and hard work have paid off.',
    type: 'image',
    url: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=happy%20female%20student%20holding%20IELTS%20certificate%20band%208.5%20achievement%20celebration&image_size=landscape_4_3',
    thumbnailUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=happy%20female%20student%20holding%20IELTS%20certificate%20band%208.5%20achievement%20celebration&image_size=square',
    category: 'achievement',
    tags: ['IELTS', 'Band 8.5', 'Achievement', 'Success'],
    studentName: 'Sarah Johnson',
    score: '8.5',
    date: new Date('2024-01-20'),
    likes: 45,
    views: 234,
    isLiked: false,
    featured: true
  },
  {
    id: '2',
    title: 'University of Oxford Acceptance',
    description: 'Michael received his acceptance letter from the University of Oxford for Masters in Computer Science!',
    type: 'image',
    url: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=male%20student%20holding%20Oxford%20University%20acceptance%20letter%20celebration%20graduation%20cap&image_size=landscape_4_3',
    thumbnailUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=male%20student%20holding%20Oxford%20University%20acceptance%20letter%20celebration%20graduation%20cap&image_size=square',
    category: 'achievement',
    tags: ['Oxford', 'Acceptance', 'Masters', 'Computer Science'],
    studentName: 'Michael Chen',
    university: 'University of Oxford',
    country: 'United Kingdom',
    date: new Date('2024-01-18'),
    likes: 67,
    views: 456,
    isLiked: true,
    featured: true
  },
  {
    id: '3',
    title: 'TOEFL 115 Success Story',
    description: 'Emma achieved an exceptional TOEFL score of 115, opening doors to top universities in the US.',
    type: 'video',
    url: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=female%20student%20celebrating%20TOEFL%20115%20score%20success%20story%20video%20thumbnail&image_size=landscape_4_3',
    thumbnailUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=female%20student%20celebrating%20TOEFL%20115%20score%20success%20story%20video%20thumbnail&image_size=square',
    category: 'testimonial',
    tags: ['TOEFL', '115', 'Success Story', 'USA'],
    studentName: 'Emma Wilson',
    score: '115',
    date: new Date('2024-01-15'),
    likes: 32,
    views: 189,
    isLiked: false,
    featured: false
  },
  {
    id: '4',
    title: 'Graduation Ceremony 2024',
    description: 'Our students celebrating their graduation from various universities around the world.',
    type: 'image',
    url: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=group%20of%20diverse%20students%20graduation%20ceremony%202024%20caps%20gowns%20celebration&image_size=landscape_4_3',
    thumbnailUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=group%20of%20diverse%20students%20graduation%20ceremony%202024%20caps%20gowns%20celebration&image_size=square',
    category: 'graduation',
    tags: ['Graduation', '2024', 'Ceremony', 'Success'],
    date: new Date('2024-01-12'),
    likes: 89,
    views: 567,
    isLiked: true,
    featured: true
  },
  {
    id: '5',
    title: 'IELTS Preparation Workshop',
    description: 'Interactive workshop session helping students prepare for their IELTS examination.',
    type: 'image',
    url: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=IELTS%20preparation%20workshop%20classroom%20students%20teacher%20interactive%20session&image_size=landscape_4_3',
    thumbnailUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=IELTS%20preparation%20workshop%20classroom%20students%20teacher%20interactive%20session&image_size=square',
    category: 'workshop',
    tags: ['IELTS', 'Workshop', 'Preparation', 'Training'],
    date: new Date('2024-01-10'),
    likes: 23,
    views: 145,
    isLiked: false,
    featured: false
  },
  {
    id: '6',
    title: 'Harvard University Acceptance',
    description: 'David received his acceptance letter from Harvard University for MBA program!',
    type: 'image',
    url: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=male%20student%20holding%20Harvard%20University%20acceptance%20letter%20MBA%20program%20celebration&image_size=landscape_4_3',
    thumbnailUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=male%20student%20holding%20Harvard%20University%20acceptance%20letter%20MBA%20program%20celebration&image_size=square',
    category: 'achievement',
    tags: ['Harvard', 'MBA', 'Acceptance', 'USA'],
    studentName: 'David Rodriguez',
    university: 'Harvard University',
    country: 'United States',
    date: new Date('2024-01-08'),
    likes: 78,
    views: 423,
    isLiked: false,
    featured: true
  },
  {
    id: '7',
    title: 'Study Abroad Fair 2024',
    description: 'Annual study abroad fair connecting students with universities from around the world.',
    type: 'video',
    url: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=study%20abroad%20fair%202024%20university%20booths%20students%20networking%20event&image_size=landscape_4_3',
    thumbnailUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=study%20abroad%20fair%202024%20university%20booths%20students%20networking%20event&image_size=square',
    category: 'event',
    tags: ['Study Abroad', 'Fair', '2024', 'Universities'],
    date: new Date('2024-01-05'),
    likes: 56,
    views: 312,
    isLiked: true,
    featured: false
  },
  {
    id: '8',
    title: 'PTE Academic Score 90',
    description: 'Lisa achieved an excellent PTE Academic score of 90, securing her admission to top Australian universities.',
    type: 'image',
    url: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=female%20student%20celebrating%20PTE%20Academic%20score%2090%20achievement%20Australia&image_size=landscape_4_3',
    thumbnailUrl: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=female%20student%20celebrating%20PTE%20Academic%20score%2090%20achievement%20Australia&image_size=square',
    category: 'achievement',
    tags: ['PTE', 'Score 90', 'Australia', 'Achievement'],
    studentName: 'Lisa Thompson',
    score: '90',
    country: 'Australia',
    date: new Date('2024-01-03'),
    likes: 41,
    views: 198,
    isLiked: false,
    featured: false
  }
]

export default function GalleryPage() {
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(mockGalleryItems)
  const [filteredItems, setFilteredItems] = useState<GalleryItem[]>(mockGalleryItems)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    filterItems()
  }, [searchQuery, selectedCategory, galleryItems])

  const filterItems = () => {
    let filtered = galleryItems

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(item => item.category === selectedCategory)
    }

    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
        item.studentName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.university?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    setFilteredItems(filtered)
  }

  const handleLike = (itemId: string) => {
    setGalleryItems(prev => prev.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          isLiked: !item.isLiked,
          likes: item.isLiked ? item.likes - 1 : item.likes + 1
        }
      }
      return item
    }))
  }

  const handleView = (item: GalleryItem) => {
    setGalleryItems(prev => prev.map(i => 
      i.id === item.id ? { ...i, views: i.views + 1 } : i
    ))
    setSelectedItem(item)
  }

  const categories = [
    { value: 'all', label: 'All', icon: ImageIcon },
    { value: 'achievement', label: 'Achievements', icon: Award },
    { value: 'graduation', label: 'Graduations', icon: GraduationCap },
    { value: 'testimonial', label: 'Testimonials', icon: Star },
    { value: 'event', label: 'Events', icon: Calendar },
    { value: 'workshop', label: 'Workshops', icon: Users }
  ]

  const featuredItems = filteredItems.filter(item => item.featured)
  const regularItems = filteredItems.filter(item => !item.featured)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-orange-500 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">Success Gallery</h1>
            <p className="text-xl text-orange-100 max-w-3xl mx-auto">
              Celebrating the achievements and milestones of our students from around the world
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-6 mb-8">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder="Search by student name, university, achievement..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button variant="outline" className="flex items-center space-x-2">
              <Filter className="h-4 w-4" />
              <span>Filter</span>
            </Button>
          </div>
        </div>

        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="mb-8">
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => {
              const Icon = category.icon
              return (
                <TabsTrigger key={category.value} value={category.value} className="flex items-center space-x-2">
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{category.label}</span>
                </TabsTrigger>
              )
            })}
          </TabsList>
        </Tabs>

        {featuredItems.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <Star className="h-6 w-6 text-yellow-500 mr-2" />
              Featured Achievements
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredItems.map((item) => (
                <Card key={item.id} className="group hover:shadow-lg transition-shadow cursor-pointer overflow-hidden">
                  <div className="relative" onClick={() => handleView(item)}>
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-opacity duration-300" />
                    
                    {item.type === 'video' && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="bg-black bg-opacity-50 rounded-full p-3">
                          <Play className="h-8 w-8 text-white" />
                        </div>
                      </div>
                    )}
                    
                    <Badge className="absolute top-3 left-3 bg-yellow-500 text-black">
                      Featured
                    </Badge>
                    
                    <Badge 
                      variant="secondary" 
                      className="absolute top-3 right-3 bg-white bg-opacity-90"
                    >
                      {item.category}
                    </Badge>
                  </div>
                  
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-lg mb-2 line-clamp-2">{item.title}</h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{item.description}</p>
                    
                    {item.studentName && (
                      <div className="flex items-center space-x-2 mb-2">
                        <GraduationCap className="h-4 w-4 text-orange-500" />
                        <span className="text-sm font-medium">{item.studentName}</span>
                      </div>
                    )}
                    
                    {item.university && (
                      <div className="flex items-center space-x-2 mb-2">
                        <Award className="h-4 w-4 text-purple-500" />
                        <span className="text-sm text-gray-600">{item.university}</span>
                      </div>
                    )}
                    
                    {item.country && (
                      <div className="flex items-center space-x-2 mb-3">
                        <MapPin className="h-4 w-4 text-green-500" />
                        <span className="text-sm text-gray-600">{item.country}</span>
                      </div>
                    )}
                    
                    <div className="flex flex-wrap gap-1 mb-3">
                      {item.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Eye className="h-4 w-4" />
                          <span>{item.views}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>{format(item.date, 'MMM dd')}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleLike(item.id)
                          }}
                          className={item.isLiked ? 'text-red-500' : 'text-gray-500'}
                        >
                          <Heart className={`h-4 w-4 ${item.isLiked ? 'fill-current' : ''}`} />
                          <span className="ml-1">{item.likes}</span>
                        </Button>
                        
                        <Button size="sm" variant="ghost" className="text-gray-500">
                          <Share2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            {selectedCategory === 'all' ? 'All Gallery Items' : `${categories.find(c => c.value === selectedCategory)?.label}`}
          </h2>
          
          {regularItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {regularItems.map((item) => (
                <Card key={item.id} className="group hover:shadow-lg transition-shadow cursor-pointer overflow-hidden">
                  <div className="relative" onClick={() => handleView(item)}>
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-opacity duration-300" />
                    
                    {item.type === 'video' && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="bg-black bg-opacity-50 rounded-full p-2">
                          <Play className="h-6 w-6 text-white" />
                        </div>
                      </div>
                    )}
                    
                    <Badge 
                      variant="secondary" 
                      className="absolute top-2 right-2 bg-white bg-opacity-90 text-xs"
                    >
                      {item.category}
                    </Badge>
                  </div>
                  
                  <CardContent className="p-3">
                    <h3 className="font-semibold text-sm mb-1 line-clamp-2">{item.title}</h3>
                    
                    {item.studentName && (
                      <div className="flex items-center space-x-1 mb-2">
                        <GraduationCap className="h-3 w-3 text-orange-500" />
                        <span className="text-xs font-medium truncate">{item.studentName}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1">
                          <Eye className="h-3 w-3" />
                          <span>{item.views}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Heart className={`h-3 w-3 ${item.isLiked ? 'fill-current text-red-500' : ''}`} />
                          <span>{item.likes}</span>
                        </div>
                      </div>
                      <span>{format(item.date, 'MMM dd')}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No items found</h3>
              <p className="text-gray-600">Try adjusting your search or filter criteria</p>
            </div>
          )}
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-purple-600 rounded-lg p-8 text-white text-center">
          <h2 className="text-2xl font-bold mb-4">Share Your Success Story</h2>
          <p className="text-orange-100 mb-6 max-w-2xl mx-auto">
            Have you achieved your study abroad goals? We'd love to feature your success story in our gallery!
          </p>
          <Button className="bg-white text-orange-500 hover:bg-gray-100">
            Submit Your Story
          </Button>
        </div>
      </div>

      {selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">{selectedItem.title}</h2>
                <Button
                  variant="ghost"
                  onClick={() => setSelectedItem(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </Button>
              </div>
              
              <div className="mb-6">
                <img
                  src={selectedItem.url}
                  alt={selectedItem.title}
                  className="w-full h-64 object-cover rounded-lg"
                />
              </div>
              
              <div className="space-y-4">
                <p className="text-gray-700">{selectedItem.description}</p>
                
                {selectedItem.studentName && (
                  <div className="flex items-center space-x-2">
                    <GraduationCap className="h-5 w-5 text-orange-500" />
                    <span className="font-medium">Student: {selectedItem.studentName}</span>
                  </div>
                )}
                
                {selectedItem.university && (
                  <div className="flex items-center space-x-2">
                    <Award className="h-5 w-5 text-purple-500" />
                    <span>University: {selectedItem.university}</span>
                  </div>
                )}
                
                {selectedItem.score && (
                  <div className="flex items-center space-x-2">
                    <Star className="h-5 w-5 text-yellow-500" />
                    <span>Score: {selectedItem.score}</span>
                  </div>
                )}
                
                <div className="flex flex-wrap gap-2">
                  {selectedItem.tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
                
                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Eye className="h-4 w-4" />
                      <span>{selectedItem.views} views</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>{format(selectedItem.date, 'MMMM dd, yyyy')}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      onClick={() => handleLike(selectedItem.id)}
                      className={selectedItem.isLiked ? 'text-red-500 border-red-500' : ''}
                    >
                      <Heart className={`h-4 w-4 mr-1 ${selectedItem.isLiked ? 'fill-current' : ''}`} />
                      {selectedItem.likes}
                    </Button>
                    
                    <Button variant="outline">
                      <Share2 className="h-4 w-4 mr-1" />
                      Share
                    </Button>
                    
                    <Button variant="outline">
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}