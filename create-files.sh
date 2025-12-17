#!/bin/bash

# Login page
cat > frontend/src/app/login/page.tsx << 'EOF'
'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { t, language, setLanguage } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold gradient-text mb-2">Mini LMS</h1>
          <h2 className="text-2xl font-bold">{t('loginTitle')}</h2>
          <button onClick={() => setLanguage(language === 'en' ? 'ru' : 'en')} className="mt-4 text-sm text-gray-600 hover:text-primary-600">
            {language === 'en' ? '🇷🇺 Русский' : '🇬🇧 English'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="card p-8 space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">{t('email')}</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="your@email.com" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">{t('password')}</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input" placeholder="••••••••" />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading ? t('loading') : t('login')}
          </button>

          <p className="text-center text-sm">
            {t('dontHaveAccount')}{' '}
            <Link href="/register" className="text-primary-600 hover:text-primary-700 font-medium">{t('register')}</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
EOF

# Register page
cat > frontend/src/app/register/page.tsx << 'EOF'
'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';

export default function RegisterPage() {
  const [formData, setFormData] = useState({ email: '', password: '', firstName: '', lastName: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { t, language, setLanguage } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(formData);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold gradient-text mb-2">Mini LMS</h1>
          <h2 className="text-2xl font-bold">{t('registerTitle')}</h2>
          <button onClick={() => setLanguage(language === 'en' ? 'ru' : 'en')} className="mt-4 text-sm text-gray-600 hover:text-primary-600">
            {language === 'en' ? '🇷🇺 Русский' : '🇬🇧 English'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="card p-8 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">{t('firstName')}</label>
              <input type="text" required value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} className="input" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">{t('lastName')}</label>
              <input type="text" required value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} className="input" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">{t('email')}</label>
            <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="input" placeholder="your@email.com" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">{t('password')}</label>
            <input type="password" required value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="input" placeholder="••••••••" />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading ? t('loading') : t('register')}
          </button>

          <p className="text-center text-sm">
            {t('alreadyHaveAccount')}{' '}
            <Link href="/login" className="text-primary-600 hover:text-primary-700 font-medium">{t('login')}</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
EOF

# Dashboard page
cat > frontend/src/app/dashboard/page.tsx << 'EOF'
'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { Course, Enrollment } from '@/types';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const router = useRouter();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      if (user?.role === 'STUDENT') {
        const res = await api.get('/enrollments/my-enrollments');
        setEnrollments(res.data);
      } else if (user?.role === 'TEACHER') {
        const res = await api.get(`/courses/instructor/${user.id}`);
        setCourses(res.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen">
      <nav className="glassmorphism border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/dashboard" className="text-2xl font-bold gradient-text">Mini LMS</Link>
            
            <div className="flex items-center gap-4">
              <button onClick={() => setLanguage(language === 'en' ? 'ru' : 'en')} className="px-3 py-2 rounded-lg hover:bg-gray-100">
                {language === 'en' ? '🇷🇺' : '🇬🇧'}
              </button>
              <Link href="/courses" className="text-gray-700 hover:text-primary-600">{t('courses')}</Link>
              {user.role === 'ADMIN' && <Link href="/admin" className="text-gray-700 hover:text-primary-600">{t('admin')}</Link>}
              <Link href="/profile" className="text-gray-700 hover:text-primary-600">{t('profile')}</Link>
              <button onClick={logout} className="btn btn-secondary text-sm">{t('logout')}</button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">
            {language === 'en' ? `Welcome, ${user.firstName}!` : `Добро пожаловать, ${user.firstName}!`}
          </h1>
          <p className="text-gray-600">
            {user.role === 'STUDENT' && (language === 'en' ? 'Continue your learning journey' : 'Продолжайте свое обучение')}
            {user.role === 'TEACHER' && (language === 'en' ? 'Manage your courses' : 'Управляйте своими курсами')}
            {user.role === 'ADMIN' && (language === 'en' ? 'System Administration' : 'Администрирование системы')}
          </p>
        </div>

        {user.role === 'STUDENT' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">{t('enrolledCourses')}</h2>
            {loading ? (
              <p>{t('loading')}</p>
            ) : enrollments.length === 0 ? (
              <div className="card p-12 text-center">
                <p className="text-gray-500 mb-4">{language === 'en' ? 'You are not enrolled in any courses yet' : 'Вы еще не записаны на курсы'}</p>
                <Link href="/courses" className="btn btn-primary">{t('courses')}</Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {enrollments.map(({ course, progress }) => (
                  <Link key={course?.id} href={`/courses/${course?.id}`} className="card card-hover">
                    <div className="h-40 bg-gradient-to-br from-primary-400 to-secondary-400"></div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold mb-2">{course?.title}</h3>
                      <div className="mb-4">
                        <div className="flex justify-between text-sm mb-1">
                          <span>{t('progress')}</span>
                          <span>{progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-primary-600 h-2 rounded-full" style={{ width: `${progress}%` }}></div>
                        </div>
                      </div>
                      <p className="text-primary-600 font-medium">{progress === 100 ? t('completed') : t('continueLearning')} →</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {user.role === 'TEACHER' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">{t('myCourses')}</h2>
              <Link href="/courses/create" className="btn btn-primary">{t('createCourse')}</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <Link key={course.id} href={`/courses/${course.id}/edit`} className="card card-hover p-6">
                  <h3 className="text-xl font-bold mb-2">{course.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">{course._count?.lessons || 0} {t('lessons')} • {course._count?.enrollments || 0} {t('students')}</p>
                  <span className={`badge ${course.published ? 'badge-success' : 'badge-warning'}`}>
                    {course.published ? 'Published' : 'Draft'}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {user.role === 'ADMIN' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link href="/admin/users" className="card card-hover p-8 text-center">
              <div className="text-4xl mb-4">👥</div>
              <h3 className="text-xl font-bold">{t('users')}</h3>
            </Link>
            <Link href="/admin/courses" className="card card-hover p-8 text-center">
              <div className="text-4xl mb-4">📚</div>
              <h3 className="text-xl font-bold">{t('courses')}</h3>
            </Link>
            <Link href="/admin/tests" className="card card-hover p-8 text-center">
              <div className="text-4xl mb-4">📝</div>
              <h3 className="text-xl font-bold">{t('tests')}</h3>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
EOF

# .env.example for frontend
cat > frontend/.env.local.example << 'EOF'
NEXT_PUBLIC_API_URL=http://localhost:5000/api
EOF

echo "Files created successfully!"
