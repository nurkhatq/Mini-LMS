# Mini LMS - Installation Guide

## Quick Installation (5 minutes)

### Step 1: Install Prerequisites

Make sure you have installed:
- Node.js 18+ (https://nodejs.org/)
- PostgreSQL (https://www.postgresql.org/download/)

### Step 2: Setup Database

1. Start PostgreSQL service
2. Create a database named `mini_lms`:

```sql
CREATE DATABASE mini_lms;
```

Or use command line:
```bash
createdb mini_lms
```

### Step 3: Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Create .env file (copy from .env.example and edit if needed)
cp .env.example .env

# The default DATABASE_URL should work for local PostgreSQL:
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mini_lms?schema=public"
# Change 'postgres' username and password if your PostgreSQL uses different credentials

# Generate Prisma Client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Seed database with mock data
npm run seed

# Start backend server
npm run dev
```

Backend will run on http://localhost:5000

### Step 4: Setup Frontend (Open New Terminal)

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local

# Start frontend development server
npm run dev
```

Frontend will run on http://localhost:3000

### Step 5: Login

Open browser and go to http://localhost:3000

Login with test accounts:

**Admin Account:**
- Email: admin@minilms.com
- Password: password123

**Teacher Account:**
- Email: john.smith@minilms.com
- Password: password123

**Student Account:**
- Email: alice@student.com
- Password: password123

## Troubleshooting

### PostgreSQL Connection Error

If you see database connection errors:

1. Make sure PostgreSQL is running
2. Check your PostgreSQL credentials
3. Update `DATABASE_URL` in `backend/.env` with your correct username and password:

```
DATABASE_URL="postgresql://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/mini_lms?schema=public"
```

### Port Already in Use

If port 5000 or 3000 is already in use:

1. Change backend port in `backend/.env`:
```
PORT=5001
```

2. Update frontend API URL in `frontend/.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:5001/api
```

### Missing Dependencies

If you see "module not found" errors:

```bash
# In backend directory
cd backend
rm -rf node_modules package-lock.json
npm install

# In frontend directory
cd frontend
rm -rf node_modules package-lock.json .next
npm install
```

## Features to Test

1. **Authentication**: Login/Register with different roles
2. **Student Features**:
   - Browse and enroll in courses
   - Complete lessons
   - Take tests
   - View certificates

3. **Teacher Features**:
   - Create courses and lessons
   - Create tests with questions
   - View student progress

4. **Admin Features**:
   - Manage users (CRUD)
   - Manage all courses
   - View system analytics

5. **Multi-language**:
   - Switch between English and Russian
   - Check UI translation consistency

6. **Search**:
   - Search for courses
   - Search for users (admin/teacher only)
   - Search for tests

## Development Tips

### View Database

```bash
cd backend
npx prisma studio
```

This opens a web interface to view and edit database records at http://localhost:5555

### Reset Database

To clear all data and start fresh:

```bash
cd backend
npx prisma migrate reset
npm run seed
```

### Backend API Documentation

API endpoints are documented in each route file in `backend/routes/`

Test API with tools like Postman or curl.

Example:
```bash
# Get all courses
curl http://localhost:5000/api/courses

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@student.com","password":"password123"}'
```

## Support

For issues:
1. Check console logs in browser (F12)
2. Check terminal output for errors
3. Verify PostgreSQL is running
4. Ensure all dependencies are installed

## Project Structure

```
mini-lms/
├── backend/              # Express.js API
│   ├── prisma/          # Database schema
│   ├── routes/          # API endpoints
│   ├── middleware/      # Auth & upload
│   └── scripts/seed.js  # Mock data
│
└── frontend/            # Next.js app
    └── src/
        ├── app/         # Pages
        ├── components/  # UI components
        ├── contexts/    # React contexts
        └── lib/         # Utilities
```

---

Happy Learning! 🎓
