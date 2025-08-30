import mongoose, { Schema, Document } from 'mongoose'

export interface ITest extends Document {
  title: string
  description: string
  category: 'ielts' | 'toefl' | 'pte' | 'duolingo' | 'general'
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  duration: number
  totalQuestions: number
  passingScore: number
  isActive: boolean
  createdBy: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const TestSchema = new Schema<ITest>({
  title: {
    type: String,
    required: [true, 'Test title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Test description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Test category is required'],
    enum: ['ielts', 'toefl', 'pte', 'duolingo', 'general']
  },
  difficulty: {
    type: String,
    required: [true, 'Difficulty level is required'],
    enum: ['beginner', 'intermediate', 'advanced']
  },
  duration: {
    type: Number,
    required: [true, 'Test duration is required'],
    min: [1, 'Duration must be at least 1 minute']
  },
  totalQuestions: {
    type: Number,
    required: [true, 'Total questions count is required'],
    min: [1, 'Must have at least 1 question']
  },
  passingScore: {
    type: Number,
    required: [true, 'Passing score is required'],
    min: [0, 'Passing score cannot be negative'],
    max: [100, 'Passing score cannot exceed 100']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
})

TestSchema.index({ category: 1, difficulty: 1 })
TestSchema.index({ isActive: 1 })
TestSchema.index({ createdBy: 1 })

export default mongoose.models.Test || mongoose.model<ITest>('Test', TestSchema)