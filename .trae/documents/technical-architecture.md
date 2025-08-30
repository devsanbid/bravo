# Bravo International - Technical Architecture Document

## 1. Architecture Design

```mermaid
graph TD
    A[User Browser] --> B[Next.js Frontend Application]
    B --> C[Next.js API Routes]
    C --> D[MongoDB Database]
    C --> E[NextAuth.js]
    C --> F[Socket.io Server]
    
    subgraph "Frontend Layer"
        B
        G[shadcn/ui Components]
        H[Tailwind CSS]
        I[React Hook Form]
        J[Recharts]
    end
    
    subgraph "Backend Layer"
        C
        E
        F
        K[Mongoose ODM]
    end
    
    subgraph "Data Layer"
        D
        L[File Storage]
    end
    
    B --> G
    B --> H
    B --> I
    B --> J
    C --> K
    K --> D
```

## 2. Technology Description

- Frontend: Next.js@14 + React@18 + TypeScript + shadcn/ui + Tailwind CSS + Recharts
- Backend: Next.js API Routes + NextAuth.js + Socket.io + Mongoose
- Database: MongoDB (local development)
- Package Manager: bun
- Development Tools: ESLint + Prettier + TypeScript

## 3. Route Definitions

| Route | Purpose |
|-------|---------|
| / | Landing page with hero, services, testimonials |
| /auth/login | User authentication login page |
| /auth/register | User registration page |
| /dashboard | Role-based dashboard (student/moderator/admin) |
| /tests | Mock test selection and management |
| /tests/[id] | Individual test taking interface |
| /tests/[id]/results | Test results and analysis |
| /progress | Student progress analytics and history |
| /messages | Real-time messaging interface |
| /gallery | Success stories and student achievements |
| /admin | Admin panel for platform management |
| /admin/users | User management interface |
| /admin/analytics | Platform-wide analytics dashboard |

## 4. API Definitions

### 4.1 Authentication APIs

**User Registration**
```
POST /api/auth/register
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| email | string | true | User email address |
| password | string | true | User password (min 8 characters) |
| name | string | true | Full name of user |
| role | string | true | User role (student/moderator/admin) |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| success | boolean | Registration status |
| user | object | User details without password |
| token | string | JWT authentication token |

**User Login**
```
POST /api/auth/login
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| email | string | true | User email address |
| password | string | true | User password |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| success | boolean | Login status |
| user | object | User details |
| token | string | JWT authentication token |

### 4.2 Mock Test APIs

**Get Available Tests**
```
GET /api/tests
```

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| tests | array | List of available mock tests |
| total | number | Total number of tests |

**Start Test Session**
```
POST /api/tests/[id]/start
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| testId | string | true | Test identifier |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| sessionId | string | Unique test session ID |
| questions | array | Test questions |
| timeLimit | number | Total time limit in minutes |

**Submit Test Answers**
```
POST /api/tests/[id]/submit
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| sessionId | string | true | Test session identifier |
| answers | array | User answers |
| timeSpent | number | true | Time spent in minutes |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| score | object | Detailed scoring breakdown |
| feedback | array | Section-wise feedback |
| resultId | string | Result identifier |

### 4.3 Messaging APIs

**Send Message**
```
POST /api/messages
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| recipientId | string | true | Recipient user ID |
| content | string | true | Message content |
| type | string | false | Message type (text/file) |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| messageId | string | Unique message identifier |
| timestamp | string | Message timestamp |
| status | string | Delivery status |

### 4.4 Gallery APIs

**Upload Gallery Post**
```
POST /api/gallery
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| title | string | true | Post title |
| description | string | true | Post description |
| image | file | true | Image file |
| studentName | string | false | Featured student name |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| postId | string | Gallery post identifier |
| imageUrl | string | Uploaded image URL |
| status | string | Upload status |

## 5. Server Architecture Diagram

```mermaid
graph TD
    A[Client Request] --> B[Next.js Middleware]
    B --> C[Authentication Layer]
    C --> D[API Route Handler]
    D --> E[Business Logic Layer]
    E --> F[Data Access Layer]
    F --> G[(MongoDB)]
    
    subgraph "Next.js Application"
        B
        C
        D
        E
        F
    end
    
    H[Socket.io Server] --> I[Real-time Events]
    I --> J[Message Broadcasting]
    
    K[File Upload Handler] --> L[Local File Storage]
```

## 6. Data Model

### 6.1 Data Model Definition

```mermaid
erDiagram
    USER ||--o{ TEST_RESULT : takes
    USER ||--o{ MESSAGE : sends
    USER ||--o{ GALLERY_POST : creates
    TEST ||--o{ TEST_RESULT : generates
    TEST ||--o{ QUESTION : contains
    
    USER {
        string id PK
        string email
        string passwordHash
        string name
        string role
        boolean isActive
        date createdAt
        date updatedAt
    }
    
    TEST {
        string id PK
        string title
        string type
        string description
        number duration
        boolean isActive
        string createdBy
        date createdAt
    }
    
    QUESTION {
        string id PK
        string testId FK
        string type
        string content
        object options
        object correctAnswer
        number points
        number order
    }
    
    TEST_RESULT {
        string id PK
        string userId FK
        string testId FK
        object answers
        object scores
        number totalScore
        number timeSpent
        date completedAt
    }
    
    MESSAGE {
        string id PK
        string senderId FK
        string recipientId FK
        string content
        string type
        boolean isRead
        date sentAt
    }
    
    GALLERY_POST {
        string id PK
        string title
        string description
        string imageUrl
        string studentName
        string createdBy FK
        date createdAt
    }
```

### 6.2 Data Definition Language

**Users Collection**
```javascript
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['student', 'moderator', 'admin'],
    default: 'student'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  profile: {
    phone: String,
    country: String,
    targetCountry: String,
    preferredTest: String
  }
}, {
  timestamps: true
});
```

**Tests Collection**
```javascript
const testSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['IELTS', 'PTE', 'GRE', 'SAT'],
    required: true
  },
  description: String,
  duration: {
    type: Number,
    required: true
  },
  sections: [{
    name: String,
    duration: Number,
    questionCount: Number
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});
```

**Questions Collection**
```javascript
const questionSchema = new mongoose.Schema({
  testId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Test',
    required: true
  },
  section: {
    type: String,
    enum: ['listening', 'reading', 'writing', 'speaking'],
    required: true
  },
  type: {
    type: String,
    enum: ['multiple-choice', 'essay', 'speaking', 'fill-blank'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  options: [String],
  correctAnswer: mongoose.Schema.Types.Mixed,
  points: {
    type: Number,
    default: 1
  },
  order: {
    type: Number,
    required: true
  },
  audioUrl: String,
  imageUrl: String
});
```

**Test Results Collection**
```javascript
const testResultSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  testId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Test',
    required: true
  },
  answers: [{
    questionId: mongoose.Schema.Types.ObjectId,
    answer: mongoose.Schema.Types.Mixed,
    isCorrect: Boolean,
    points: Number
  }],
  scores: {
    listening: Number,
    reading: Number,
    writing: Number,
    speaking: Number,
    overall: Number
  },
  timeSpent: Number,
  feedback: [{
    section: String,
    score: Number,
    suggestions: [String]
  }]
}, {
  timestamps: true
});
```

**Messages Collection**
```javascript
const messageSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  recipientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['text', 'file', 'image'],
    default: 'text'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  fileUrl: String
}, {
  timestamps: true
});
```

**Gallery Posts Collection**
```javascript
const galleryPostSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  imageUrl: {
    type: String,
    required: true
  },
  studentName: String,
  achievement: String,
  country: String,
  university: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isPublished: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});
```

**Initial Data Setup**
```javascript
const adminUser = {
  email: 'admin@bravointernational.com',
  passwordHash: '$2b$10$hashedPassword',
  name: 'System Administrator',
  role: 'admin',
  isActive: true
};

const sampleTests = [
  {
    title: 'IELTS Academic Practice Test 1',
    type: 'IELTS',
    description: 'Complete IELTS Academic test with all four sections',
    duration: 180,
    sections: [
      { name: 'Listening', duration: 30, questionCount: 40 },
      { name: 'Reading', duration: 60, questionCount: 40 },
      { name: 'Writing', duration: 60, questionCount: 2 },
      { name: 'Speaking', duration: 15, questionCount: 3 }
    ]
  },
  {
    title: 'PTE Academic Mock Test 1',
    type: 'PTE',
    description: 'PTE Academic practice test with computer-based format',
    duration: 200,
    sections: [
      { name: 'Speaking & Writing', duration: 77, questionCount: 25 },
      { name: 'Reading', duration: 32, questionCount: 20 },
      { name: 'Listening', duration: 45, questionCount: 23 }
    ]
  }
];
```