# Mini-LMS Setup Instructions

This guide will help you set up and run the Mini-LMS application with all new features including messaging system.

## Prerequisites

- Node.js 18+ installed
- PostgreSQL installed and running
- Git (optional)

## Step-by-Step Setup

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file (if not exists)
cp .env.example .env
```

Edit the `.env` file and set your database connection:
```
DATABASE_URL="postgresql://postgres:password@localhost:5432/mini_lms?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this"
PORT=5000
```

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations (this will create the Message table and other updates)
npx prisma migrate dev --name add_messaging_system

# Seed the database with mock data
npm run seed

# Start backend server
npm run dev
```

Backend will run on http://localhost:5000

### 2. Frontend Setup

Open a new terminal window:

```bash
cd frontend

# Install dependencies (includes date-fns)
npm install

# Create .env.local file
echo NEXT_PUBLIC_API_URL=http://localhost:5000/api > .env.local

# Start frontend
npm run dev
```

Frontend will run on http://localhost:3000

## Test Credentials

After seeding, you can login with these accounts:

**Admin Account:**
- Email: admin@minilms.com
- Password: password123

**Teacher Account:**
- Email: john.smith@minilms.com
- Password: password123

**Student Account:**
- Email: alice@student.com
- Password: password123

## New Features Added

### Messaging System
- Real-time messaging between users
- Conversation list with unread indicators
- Message notifications
- Backend API routes at `/api/messages`

### Enhanced Admin Panel
- Admin Dashboard with statistics
- Course management page
- Test management page
- User management (already existed)

### Course Management
- Course detail page with lessons and tests
- Course creation and editing for teachers
- Lesson management within courses
- Rich lesson content with video support

### Test Taking System
- Interactive test-taking interface
- Timer functionality
- Question navigation
- Automatic grading
- Detailed results page

### Certificates
- Auto-generated PDF certificates
- Certificate viewing and downloading
- Certificate verification

### User Profile
- Profile editing
- Avatar upload
- Password change
- User statistics

### Notifications
- Notification center
- Mark as read/unread
- Different notification types (INFO, SUCCESS, WARNING, ERROR)

### UI Components
- Navbar with notifications and messages
- CourseCard component
- TestCard component
- LessonCard component
- ProgressBar component
- LoadingSpinner component
- Modal component
- EmptyState component

## Project Structure

```
mini-lms/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database schema with Message model
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── courses.js
│   │   ├── lessons.js
│   │   ├── tests.js
│   │   ├── enrollments.js
│   │   ├── certificates.js
│   │   ├── notifications.js
│   │   ├── search.js
│   │   └── messages.js            # NEW: Messaging routes
│   ├── middleware/
│   ├── scripts/
│   │   └── seed.js
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── page.tsx                    # Home page
    │   │   ├── login/page.tsx
    │   │   ├── register/page.tsx
    │   │   ├── dashboard/page.tsx
    │   │   ├── courses/
    │   │   │   ├── page.tsx                # Course listing
    │   │   │   ├── [id]/page.tsx           # Course detail
    │   │   │   ├── [id]/edit/page.tsx      # Course edit
    │   │   │   └── create/page.tsx         # Course create
    │   │   ├── lessons/
    │   │   │   └── [id]/page.tsx           # Lesson view
    │   │   ├── tests/
    │   │   │   └── [id]/
    │   │   │       ├── take/page.tsx       # Take test
    │   │   │       └── results/page.tsx    # Test results
    │   │   ├── profile/page.tsx            # User profile
    │   │   ├── certificates/page.tsx       # Certificates
    │   │   ├── notifications/page.tsx      # Notifications
    │   │   ├── messages/page.tsx           # NEW: Messages
    │   │   └── admin/
    │   │       ├── page.tsx                # Admin dashboard
    │   │       ├── users/page.tsx
    │   │       ├── courses/page.tsx        # NEW
    │   │       └── tests/page.tsx          # NEW
    │   ├── components/
    │   │   ├── Navbar.tsx                  # NEW
    │   │   ├── CourseCard.tsx              # NEW
    │   │   ├── TestCard.tsx                # NEW
    │   │   ├── LessonCard.tsx              # NEW
    │   │   ├── ProgressBar.tsx             # NEW
    │   │   ├── LoadingSpinner.tsx          # NEW
    │   │   ├── Modal.tsx                   # NEW
    │   │   ├── EmptyState.tsx              # NEW
    │   │   └── NotificationItem.tsx        # NEW
    │   ├── contexts/
    │   │   ├── AuthContext.tsx
    │   │   └── LanguageContext.tsx
    │   ├── lib/
    │   │   ├── api.ts
    │   │   └── translations.ts
    │   └── types/
    │       └── index.ts
    └── public/
```

## Database Schema

The application uses the following models:

- **User**: User accounts with roles (STUDENT, TEACHER, ADMIN)
- **Course**: Courses with lessons and tests
- **Lesson**: Course lessons with video support
- **Test**: Tests/quizzes with questions
- **Question**: Test questions with multiple choice answers
- **TestAttempt**: Student test attempts
- **TestAnswer**: Individual answers for test attempts
- **Enrollment**: Student course enrollments
- **LessonProgress**: Student lesson completion tracking
- **Certificate**: Generated certificates for passing students
- **Notification**: User notifications
- **Message**: NEW - User messages for chat functionality

## Troubleshooting

### Database Issues

If you encounter database errors:

```bash
cd backend

# Reset database
npx prisma migrate reset

# This will drop the database, recreate it, run all migrations, and seed data
```

### Port Already in Use

If port 5000 or 3000 is already in use:

**Backend:**
- Change PORT in backend/.env
- Update NEXT_PUBLIC_API_URL in frontend/.env.local

**Frontend:**
- Run with different port: `npm run dev -- -p 3001`

### Missing Dependencies

If you see import errors:

```bash
# In frontend directory
npm install date-fns

# In backend directory
npm install
```

### Prisma Client Issues

```bash
cd backend
npx prisma generate
```

## Features Checklist

- ✅ Authentication (JWT-based)
- ✅ User Roles (STUDENT, TEACHER, ADMIN)
- ✅ Course Management (CRUD)
- ✅ Lesson Management with video support
- ✅ Test/Quiz system with auto-grading
- ✅ Certificate generation (PDF)
- ✅ Progress Tracking
- ✅ Enrollments
- ✅ File Upload (avatars, thumbnails)
- ✅ Notifications
- ✅ Messaging System
- ✅ Search Functionality
- ✅ Admin Panel with CRUD
- ✅ Multi-language Support (EN/RU)
- ✅ Responsive UI
- ✅ Beautiful modern design

## Support

For issues or questions:
1. Check the console for error messages
2. Verify all dependencies are installed
3. Ensure PostgreSQL is running
4. Check that .env files are configured correctly

## Development Notes

- Backend uses Express.js with Prisma ORM
- Frontend uses Next.js 14 with App Router
- Styling with Tailwind CSS
- State management with React Context
- Form validation and error handling
- Toast notifications with react-hot-toast
- Date formatting with date-fns

Enjoy using Mini-LMS! 🎓
