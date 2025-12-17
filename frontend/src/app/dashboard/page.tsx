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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">
            {t('welcome')}, {user.firstName}!
          </h1>
          <p className="text-gray-600">
            {user.role === 'STUDENT' && t('continueYourLearning')}
            {user.role === 'TEACHER' && t('manageYourCourses')}
            {user.role === 'ADMIN' && t('systemAdministration')}
          </p>
        </div>

        {user.role === 'STUDENT' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">{t('enrolledCourses')}</h2>
            {loading ? (
              <p>{t('loading')}</p>
            ) : enrollments.length === 0 ? (
              <div className="card p-12 text-center">
                <p className="text-gray-500 mb-4">{t('notEnrolledYet')}</p>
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
                    {course.published ? t('published') : t('draft')}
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
