export type Role = 'STUDENT' | 'TEACHER' | 'ADMIN';

export type NotificationType = 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  avatar?: string;
  bio?: string;
  createdAt: string;
  _count?: {
    enrollments?: number;
    createdCourses?: number;
    certificates?: number;
  };
}

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail?: string;
  category: string;
  level: string;
  duration: number;
  instructorId: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
  instructor?: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
    bio?: string;
  };
  lessons?: Lesson[];
  tests?: Test[];
  _count?: {
    lessons?: number;
    enrollments?: number;
    tests?: number;
  };
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  content: string;
  videoUrl?: string;
  order: number;
  duration: number;
  createdAt: string;
  updatedAt: string;
  course?: Course;
  completed?: boolean;
  completedAt?: string;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  enrolledAt: string;
  completedAt?: string;
  progress: number;
  user?: User;
  course?: Course;
}

export interface Test {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  duration: number;
  passingScore: number;
  createdBy: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
  course?: {
    id: string;
    title: string;
  };
  questions?: Question[];
  _count?: {
    questions?: number;
    attempts?: number;
  };
}

export interface Question {
  id: string;
  testId: string;
  question: string;
  options: string[];
  correctAnswer?: number;
  points: number;
  order: number;
}

export interface TestAttempt {
  id: string;
  userId: string;
  testId: string;
  score: number;
  passed: boolean;
  startedAt: string;
  completedAt?: string;
  user?: User;
  test?: Test;
  answers?: TestAnswer[];
}

export interface TestAnswer {
  id: string;
  attemptId: string;
  questionId: string;
  selectedAnswer: number;
  isCorrect: boolean;
  question?: Question;
}

export interface Certificate {
  id: string;
  userId: string;
  attemptId: string;
  courseId: string;
  courseName: string;
  userName: string;
  score: number;
  issuedAt: string;
  certificateUrl?: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
}

export interface SearchResults {
  courses?: Course[];
  users?: User[];
  tests?: Test[];
}

export interface AuthResponse {
  user: User;
  token: string;
}
