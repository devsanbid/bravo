import mongoose, { Schema, Document } from 'mongoose'

export interface IGalleryPost extends Document {
  title: string
  description: string
  imageUrl: string
  category: 'success-story' | 'achievement' | 'event' | 'testimonial'
  studentName?: string
  studentCountry?: string
  score?: string
  university?: string
  isPublished: boolean
  createdBy: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const GalleryPostSchema = new Schema<IGalleryPost>({
  title: {
    type: String,
    required: [true, 'Post title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Post description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  imageUrl: {
    type: String,
    required: [true, 'Image URL is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Post category is required'],
    enum: ['success-story', 'achievement', 'event', 'testimonial']
  },
  studentName: {
    type: String,
    trim: true,
    maxlength: [50, 'Student name cannot exceed 50 characters']
  },
  studentCountry: {
    type: String,
    trim: true,
    maxlength: [50, 'Country name cannot exceed 50 characters']
  },
  score: {
    type: String,
    trim: true,
    maxlength: [20, 'Score cannot exceed 20 characters']
  },
  university: {
    type: String,
    trim: true,
    maxlength: [100, 'University name cannot exceed 100 characters']
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Creator ID is required']
  }
}, {
  timestamps: true
})

GalleryPostSchema.index({ category: 1, isPublished: 1 })
GalleryPostSchema.index({ isPublished: 1, createdAt: -1 })
GalleryPostSchema.index({ createdBy: 1 })

export default mongoose.models.GalleryPost || mongoose.model<IGalleryPost>('GalleryPost', GalleryPostSchema)