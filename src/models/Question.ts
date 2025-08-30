import mongoose, { Schema, Document } from 'mongoose'

export interface IQuestion extends Document {
  testId: mongoose.Types.ObjectId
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

const QuestionSchema = new Schema<IQuestion>({
  testId: {
    type: Schema.Types.ObjectId,
    ref: 'Test',
    required: [true, 'Test ID is required']
  },
  type: {
    type: String,
    required: [true, 'Question type is required'],
    enum: ['multiple-choice', 'true-false', 'fill-blank', 'essay', 'listening', 'reading']
  },
  question: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true
  },
  options: {
    type: [String],
    validate: {
      validator: function(this: IQuestion, options: string[]) {
        if (this.type === 'multiple-choice' || this.type === 'true-false') {
          return options && options.length >= 2
        }
        return true
      },
      message: 'Multiple choice and true/false questions must have at least 2 options'
    }
  },
  correctAnswer: {
    type: Schema.Types.Mixed,
    required: [true, 'Correct answer is required']
  },
  explanation: {
    type: String,
    trim: true
  },
  points: {
    type: Number,
    required: [true, 'Points value is required'],
    min: [1, 'Points must be at least 1'],
    default: 1
  },
  audioUrl: {
    type: String,
    trim: true
  },
  imageUrl: {
    type: String,
    trim: true
  },
  order: {
    type: Number,
    required: [true, 'Question order is required'],
    min: [1, 'Order must be at least 1']
  }
}, {
  timestamps: true
})

QuestionSchema.index({ testId: 1, order: 1 })
QuestionSchema.index({ testId: 1, type: 1 })

export default mongoose.models.Question || mongoose.model<IQuestion>('Question', QuestionSchema)