import mongoose, { Schema, Document } from 'mongoose'

export interface ITestResult extends Document {
  userId: mongoose.Types.ObjectId
  testId: mongoose.Types.ObjectId
  answers: {
    questionId: mongoose.Types.ObjectId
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

const AnswerSchema = new Schema({
  questionId: {
    type: Schema.Types.ObjectId,
    ref: 'Question',
    required: true
  },
  answer: {
    type: Schema.Types.Mixed,
    required: true
  },
  isCorrect: {
    type: Boolean,
    required: true
  },
  points: {
    type: Number,
    required: true,
    min: 0
  }
}, { _id: false })

const TestResultSchema = new Schema<ITestResult>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  testId: {
    type: Schema.Types.ObjectId,
    ref: 'Test',
    required: [true, 'Test ID is required']
  },
  answers: {
    type: [AnswerSchema],
    default: []
  },
  totalScore: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  percentage: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    default: 0
  },
  timeSpent: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  status: {
    type: String,
    required: true,
    enum: ['completed', 'in-progress', 'abandoned'],
    default: 'in-progress'
  },
  startedAt: {
    type: Date,
    required: true,
    default: Date.now
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
})

TestResultSchema.index({ userId: 1, testId: 1 })
TestResultSchema.index({ userId: 1, status: 1 })
TestResultSchema.index({ testId: 1, status: 1 })
TestResultSchema.index({ createdAt: -1 })

export default mongoose.models.TestResult || mongoose.model<ITestResult>('TestResult', TestResultSchema)