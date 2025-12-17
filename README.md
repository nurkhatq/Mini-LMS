# Mini LMS - Learning Management System

A modern, full-stack Learning Management System built with Next.js, Node.js, Express, Prisma, and PostgreSQL.

## Features

✅ **Authentication** - Secure login/register with JWT
✅ **User Roles** - Student, Teacher, Admin with role-based access
✅ **Course Management** - Create, edit, and manage courses
✅ **Lessons** - Rich lesson content with video support
✅ **Tests & Quizzes** - Create tests with automatic grading
✅ **Certificates** - Auto-generated PDF certificates
✅ **Progress Tracking** - Track student progress through courses
✅ **File Upload** - Upload course thumbnails and materials
✅ **Notifications** - Real-time notification system
✅ **Search** - Global search across courses, users, and tests
✅ **Admin Panel** - Complete CRUD operations for all entities
✅ **Multi-language** - English and Russian support
✅ **Beautiful UI** - Modern, responsive design with Tailwind CSS

## Tech Stack

**Frontend:**
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- React Hot Toast

**Backend:**
- Node.js
- Express
- Prisma ORM
- PostgreSQL
- JWT Authentication
- Multer (file uploads)
- PDFKit (certificate generation)

## Quick Start

### Prerequisites

- Node.js 18+ installed
- PostgreSQL installed and running

### Installation

1. **Clone and setup:**

```bash
cd mini-lms
```

2. **Setup Backend:**

```bash
cd backend
npm install

# Create .env file
cp .env.example .env

# Edit .env and set your DATABASE_URL
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mini_lms?schema=public"

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed the database with mock data
npm run seed

# Start backend
npm run dev
```

Backend will run on http://localhost:5000

3. **Setup Frontend:**

Open a new terminal:

```bash
cd frontend
npm install

# Create .env.local file
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local

# Start frontend
npm run dev
```

Frontend will run on http://localhost:3000

### Test Credentials

After seeding, you can login with:

**Admin:**
- Email: admin@minilms.com
- Password: password123

**Teacher:**
- Email: john.smith@minilms.com
- Password: password123

**Student:**
- Email: alice@student.com
- Password: password123

## Project Structure

```
mini-lms/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database schema
│   ├── routes/                    # API routes
│   ├── middleware/                # Auth & upload middleware
│   ├── scripts/
│   │   └── seed.js               # Mock data seeder
│   └── server.js                 # Express server
│
└── frontend/
    ├── src/
    │   ├── app/                  # Next.js pages
    │   ├── components/           # React components
    │   ├── contexts/             # React contexts
    │   ├── lib/                  # Utilities & API client
    │   └── types/                # TypeScript types
    └── public/                   # Static files
```

## Key Features Explained

### 1. Authentication System
- JWT-based authentication
- Role-based access control (RBAC)
- Protected routes and API endpoints

### 2. Course Management
- Teachers can create and manage courses
- Rich text content for lessons
- Video embedding support
- Progress tracking

### 3. Testing System
- Create multiple-choice tests
- Automatic grading
- Score tracking
- Certificate generation for passing students

### 4. Admin Panel
- User management (CRUD)
- Course management
- Test oversight
- Role assignment

### 5. Multi-language Support
- English and Russian languages
- Easy language switching
- Persistent language preference

### 6. Search Functionality
- Search across courses, tests, and users
- Role-based search results
- Real-time search suggestions

## API Endpoints

### Auth
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login
- GET `/api/auth/me` - Get current user

### Courses
- GET `/api/courses` - List all courses
- GET `/api/courses/:id` - Get course details
- POST `/api/courses` - Create course (Teacher/Admin)
- PUT `/api/courses/:id` - Update course
- DELETE `/api/courses/:id` - Delete course

### Tests
- GET `/api/tests/course/:courseId` - Get course tests
- POST `/api/tests` - Create test (Teacher/Admin)
- POST `/api/tests/:id/submit` - Submit test attempt

### Enrollments
- POST `/api/enrollments` - Enroll in course
- GET `/api/enrollments/my-enrollments` - Get user enrollments

[See full API documentation in backend/routes/]

## Development

### Run Backend in Development Mode
```bash
cd backend
npm run dev
```

### Run Frontend in Development Mode
```bash
cd frontend
npm run dev
```

### Database Management
```bash
# View database in Prisma Studio
cd backend
npx prisma studio

# Reset database
npx prisma migrate reset

# Re-seed database
npm run seed
```

## Building for Production

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
cd frontend
npm run build
npm start
```

## Troubleshooting

**Database connection error:**
- Ensure PostgreSQL is running
- Check DATABASE_URL in backend/.env

**Frontend can't connect to backend:**
- Ensure backend is running on port 5000
- Check NEXT_PUBLIC_API_URL in frontend/.env.local

**Mock data not loading:**
- Run `npm run seed` in the backend directory
- Check database connection

## License

MIT License - feel free to use this project for learning and development.

## Support

For issues and questions, please check the code comments or create an issue in the repository.

---

Built with ❤️ for learning and education
