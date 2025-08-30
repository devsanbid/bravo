# Bravo International - Student Consultancy Web Application

## 1. Product Overview

Bravo International is a comprehensive student consultancy web application designed to help students prepare for international standardized tests and pursue study abroad opportunities. The platform connects students with moderators for personalized guidance and provides mock test environments similar to PTE/IELTS examinations.

The application serves students seeking international education opportunities, moderators providing guidance and test management, and administrators overseeing the entire platform. It aims to streamline the test preparation process while building a community of successful international students.

Target market: International education consultancy with focus on standardized test preparation and study abroad guidance.

## 2. Core Features

### 2.1 User Roles

| Role | Registration Method | Core Permissions |
|------|---------------------|------------------|
| Student | Email registration with verification | Take mock tests, view progress, message moderators, view gallery |
| Moderator | Admin invitation with approval | Manage test questions, view student performance, post gallery content, message students, manage student accounts |
| Admin | System-level access | Full platform control, analytics dashboard, user management, content moderation |

### 2.2 Feature Module

Our student consultancy platform consists of the following main pages:

1. **Landing Page**: hero section with branding, services showcase, countries section, testimonials, director's message, call-to-action buttons.
2. **Authentication Pages**: login/register forms with role-based access control.
3. **Dashboard**: role-specific dashboards with navigation and quick access to key features.
4. **Mock Test Pages**: test selection, test interface with timers, question types (MCQ, writing, speaking uploads).
5. **Progress Analytics**: test history, performance charts, detailed reports.
6. **Messaging System**: real-time chat interface between students and moderators.
7. **Gallery Page**: grid-based display of success stories and student achievements.
8. **Admin Panel**: comprehensive management interface for users, content, and analytics.

### 2.3 Page Details

| Page Name | Module Name | Feature description |
|-----------|-------------|---------------------|
| Landing Page | Hero Section | Display company branding, tagline "THINK ABROAD, THINK BRAVO", call-to-action buttons |
| Landing Page | Services Section | Showcase test preparation services (IELTS, PTE, GRE, SAT) with descriptions |
| Landing Page | Countries Section | Display study abroad destinations with country information |
| Landing Page | Testimonials | Show student success stories and feedback |
| Landing Page | Director's Message | Display personalized message from director about company journey |
| Landing Page | Navigation & Theme | Dark/light mode toggle, responsive navigation menu |
| Authentication | Login/Register | Email-based authentication with JWT/NextAuth, role assignment |
| Dashboard | Student Dashboard | Quick access to tests, progress overview, recent messages |
| Dashboard | Moderator Dashboard | Student management, test question uploads, performance analytics |
| Dashboard | Admin Dashboard | Complete platform analytics, user management, content control |
| Mock Test | Test Selection | Browse available tests by type (Listening, Speaking, Reading, Writing) |
| Mock Test | Test Interface | Countdown timers per section, question navigation, answer submission |
| Mock Test | Question Types | Multiple choice questions, text input for writing, file upload for speaking |
| Progress Analytics | Test History | List of completed tests with scores and dates |
| Progress Analytics | Performance Charts | Visual analytics using recharts for progress tracking |
| Progress Analytics | Detailed Reports | Section-wise breakdown of performance and recommendations |
| Messaging | Chat Interface | Real-time messaging between students and moderators |
| Messaging | Message Management | Message history, notification system, online status |
| Gallery | Success Stories | Grid layout displaying student achievements and visa approvals |
| Gallery | Content Management | Upload and manage gallery posts (moderator/admin only) |
| Admin Panel | User Management | Approve, block, update student and moderator accounts |
| Admin Panel | Content Moderation | Manage test questions, gallery posts, and platform content |
| Admin Panel | Analytics Dashboard | Platform-wide statistics and performance metrics |

## 3. Core Process

**Student Flow:**
Students register and login to access the platform. They can browse and attempt mock tests with section-wise timers, view their progress through detailed analytics, communicate with moderators via messaging system, and browse the gallery for inspiration from successful students.

**Moderator Flow:**
Moderators manage test content by uploading questions, monitor student performance through analytics, post success stories to the gallery, communicate directly with students, and manage student accounts with approval/blocking capabilities.

**Admin Flow:**
Admins have complete platform oversight including user management, content moderation, analytics monitoring, and system configuration.

```mermaid
graph TD
    A[Landing Page] --> B[Login/Register]
    B --> C{User Role}
    C -->|Student| D[Student Dashboard]
    C -->|Moderator| E[Moderator Dashboard]
    C -->|Admin| F[Admin Dashboard]
    
    D --> G[Mock Tests]
    D --> H[Progress Analytics]
    D --> I[Messaging]
    D --> J[Gallery]
    
    G --> K[Test Interface]
    K --> L[Results]
    L --> H
    
    E --> M[Manage Tests]
    E --> N[Student Performance]
    E --> O[Gallery Management]
    E --> I
    
    F --> P[User Management]
    F --> Q[Content Management]
    F --> R[Analytics Dashboard]
```

## 4. User Interface Design

### 4.1 Design Style

- **Primary Colors**: Orange (#f97316) and Purple (#8b5cf6) for the main brand colors
- **Secondary Colors**: Light purple (#f3f4f6) for backgrounds, warm gray (#374151) for text, accent colors derived from orange and purple variations
- **Button Style**: Rounded corners with subtle shadows, orange to purple gradient backgrounds for primary actions
- **Font**: Inter or similar modern sans-serif, 16px base size, 14px for secondary text
- **Layout Style**: Card-based design with clean spacing, top navigation with sidebar for dashboards
- **Icons**: Lucide React icons for consistency, educational and international theme emojis

### 4.2 Page Design Overview

| Page Name | Module Name | UI Elements |
|-----------|-------------|-------------|
| Landing Page | Hero Section | Full-width background image, centered logo and tagline, gradient overlay, prominent CTA buttons |
| Landing Page | Services Section | 4-column grid layout, service cards with icons, hover effects, responsive stacking |
| Landing Page | Countries Section | Interactive country cards with flags, study destination highlights |
| Landing Page | Director's Message | Professional headshot, quoted text in elegant typography, company values |
| Mock Test | Test Interface | Clean question layout, progress bar, timer display, navigation buttons, answer input fields |
| Dashboard | Analytics | Chart containers using recharts, metric cards, color-coded performance indicators |
| Messaging | Chat Interface | WhatsApp-style message bubbles, typing indicators, timestamp display |
| Gallery | Success Grid | Masonry layout, image cards with overlay text, modal view for details |

### 4.3 Responsiveness

The application is mobile-first responsive design with breakpoints at 768px (tablet) and 1024px (desktop). Touch-optimized interactions for mobile devices including swipe gestures for test navigation and tap-friendly button sizing. Desktop version features enhanced layouts with sidebar navigation and multi-column content display.