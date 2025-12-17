'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/lib/translations';
import api from '@/lib/api';
import { Course, Lesson, Test, Enrollment } from '@/types';
import LoadingSpinner from '@/components/LoadingSpinner';
import LessonCard from '@/components/LessonCard';
import TestCard from '@/components/TestCard';
import ProgressBar from '@/components/ProgressBar';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { language } = useLanguage();
  const t = translations[language];

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    if (user) {
      fetchCourseData();
    }
  }, [params.id, user]);

  const fetchCourseData = async () => {
    try {
      setLoading(true);

      const [courseRes, lessonsRes, testsRes] = await Promise.all([
        api.get(`/courses/${params.id}`),
        api.get(`/lessons/course/${params.id}`),
        api.get(`/tests/course/${params.id}`)
      ]);

      setCourse(courseRes.data);
      setLessons(lessonsRes.data);
      setTests(testsRes.data.filter((test: Test) => test.published));

      if (user?.role === 'STUDENT') {
        try {
          const enrollmentRes = await api.get(`/enrollments/course/${params.id}`);
          if (enrollmentRes.data) {
            setEnrollment(enrollmentRes.data);
            setIsEnrolled(true);

            const progressRes = await api.get(`/enrollments/course/${params.id}/progress`);
            const lessonsWithProgress = progressRes.data.lessons.map((lessonData: any) => ({
              ...lessonData,
              completed: lessonData.completed || false
            }));
            setLessons(lessonsWithProgress);
          } else {
            setIsEnrolled(false);
          }
        } catch (error) {
          setIsEnrolled(false);
        }
      } else {
        setIsEnrolled(true);
      }
    } catch (error) {
      console.error('Error fetching course:', error);
      toast.error(t.errorOccurred);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    try {
      setEnrolling(true);
      await api.post('/enrollments', { courseId: params.id });
      toast.success(t.enrollmentSuccess);
      setIsEnrolled(true);
      fetchCourseData();
    } catch (error) {
      console.error('Error enrolling:', error);
      toast.error(t.errorOccurred);
    } finally {
      setEnrolling(false);
    }
  };

  const handleUnenroll = async () => {
    if (!confirm(t.confirmUnenroll)) return;

    try {
      await api.delete(`/enrollments/${params.id}`);
      toast.success(t.unenrollmentSuccess);
      setIsEnrolled(false);
      setEnrollment(null);
    } catch (error) {
      console.error('Error unenrolling:', error);
      toast.error(t.errorOccurred);
    }
  };

  const getLevelColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'beginner':
        return 'bg-green-100 text-green-700';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-700';
      case 'advanced':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <LoadingSpinner text={t.loading} />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">{t.courseNotFound}</h2>
          <Link href="/courses" className="btn btn-primary">
            {t.back}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <button onClick={() => router.back()} className="btn btn-secondary mb-4">
          <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t.back}
        </button>
      </div>

      {/* Course Hero */}
      <div className="card mb-8 overflow-hidden">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="relative h-64 md:h-auto bg-gradient-to-br from-blue-400 to-indigo-600">
            {course.thumbnail ? (
              <img
                src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${course.thumbnail}`}
                alt={course.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <svg className="w-32 h-32 text-white opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
            )}
          </div>

          <div className="p-6 md:p-8">
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="badge badge-primary">{course.category}</span>
              <span className={`badge ${getLevelColor(course.level)}`}>
                {t[course.level?.toLowerCase() as keyof typeof t] || course.level}
              </span>
              {!course.published && (
                <span className="badge bg-gray-100 text-gray-700">{t.draft}</span>
              )}
            </div>

            <h1 className="text-4xl font-bold text-gray-900 mb-4">{course.title}</h1>
            <p className="text-gray-600 mb-6">{course.description}</p>

            {course.instructor && (
              <div className="flex items-center space-x-3 mb-6 pb-6 border-b border-gray-200">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold">
                  {course.instructor.firstName[0]}{course.instructor.lastName[0]}
                </div>
                <div>
                  <p className="text-sm text-gray-500">{t.instructor}</p>
                  <p className="font-semibold text-gray-900">
                    {course.instructor.firstName} {course.instructor.lastName}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-gray-500 mb-1">{t.lessons}</p>
                <p className="text-2xl font-bold text-gray-900">{lessons.length}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">{t.duration}</p>
                <p className="text-2xl font-bold text-gray-900">{course.duration}h</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">{t.students}</p>
                <p className="text-2xl font-bold text-gray-900">{course._count?.enrollments || 0}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">{t.tests}</p>
                <p className="text-2xl font-bold text-gray-900">{tests.length}</p>
              </div>
            </div>

            {user?.role === 'STUDENT' && (
              <>
                {isEnrolled ? (
                  <div className="space-y-4">
                    {enrollment && (
                      <ProgressBar
                        progress={enrollment.progress}
                        label={t.yourProgress}
                      />
                    )}
                    <div className="flex space-x-3">
                      <Link href={`#lessons`} className="flex-1 btn btn-primary text-center">
                        {enrollment?.progress > 0 ? t.continueLearning : t.startLearning}
                      </Link>
                      <button onClick={handleUnenroll} className="btn btn-secondary">
                        {t.unenroll}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="w-full btn btn-primary"
                  >
                    {enrolling ? t.loading : t.enroll}
                  </button>
                )}
              </>
            )}

            {user?.role === 'TEACHER' && user.id === course.instructorId && (
              <Link href={`/courses/${course.id}/edit`} className="w-full btn btn-primary text-center">
                {t.edit} {t.courses}
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Lessons Section */}
      <div id="lessons" className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">{t.lessons}</h2>
        {lessons.length > 0 ? (
          <div className="space-y-3">
            {lessons.map((lesson) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                completed={lesson.completed}
                onClick={() => {
                  if (isEnrolled || user?.role !== 'STUDENT') {
                    router.push(`/lessons/${lesson.id}`);
                  } else {
                    toast.error(t.pleaseEnrollFirst);
                  }
                }}
              />
            ))}
          </div>
        ) : (
          <div className="card p-12 text-center">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <p className="text-gray-500">{t.noLessonsYet}</p>
          </div>
        )}
      </div>

      {/* Tests Section */}
      {tests.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">{t.tests}</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {tests.map((test) => (
              <TestCard key={test.id} test={test} courseId={course.id} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
