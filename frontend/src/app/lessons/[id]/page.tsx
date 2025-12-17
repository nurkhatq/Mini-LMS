'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/lib/translations';
import api from '@/lib/api';
import { Lesson } from '@/types';
import LoadingSpinner from '@/components/LoadingSpinner';
import { getYouTubeEmbedUrl, isYouTubeUrl } from '@/lib/youtube';
import { sanitizeHtml } from '@/lib/sanitize';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function LessonViewPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { language } = useLanguage();
  const t = translations[language];

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [allLessons, setAllLessons] = useState<Lesson[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    if (user) {
      fetchLessonData();
    }
  }, [params.id, user]);

  const fetchLessonData = async () => {
    try {
      setLoading(true);

      const lessonRes = await api.get(`/lessons/${params.id}`);
      setLesson(lessonRes.data);

      if (lessonRes.data.courseId) {
        const allLessonsRes = await api.get(`/lessons/course/${lessonRes.data.courseId}`);
        setAllLessons(allLessonsRes.data);

        if (user?.role === 'STUDENT') {
          try {
            const progressRes = await api.get(`/lessons/${params.id}/progress`);
            setIsCompleted(progressRes.data.completed);
          } catch (error) {
            setIsCompleted(false);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching lesson:', error);
      toast.error(t.errorOccurred);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkComplete = async () => {
    try {
      setCompleting(true);
      const response = await api.post(`/lessons/${params.id}/complete`);
      toast.success(t.lessonCompleted);
      setIsCompleted(true);

      // Check if course is completed by fetching enrollment
      try {
        const enrollmentRes = await api.get(`/enrollments/course/${lesson?.courseId}`);
        if (enrollmentRes.data && enrollmentRes.data.progress === 100) {
          toast.success(t.courseCompleted, {
            duration: 5000,
          });
        }
      } catch (error) {
        console.error('Error checking course completion:', error);
      }
    } catch (error) {
      console.error('Error marking lesson complete:', error);
      toast.error(t.errorOccurred);
    } finally {
      setCompleting(false);
    }
  };

  const goToNextLesson = () => {
    const currentIndex = allLessons.findIndex(l => l.id === lesson?.id);
    if (currentIndex < allLessons.length - 1) {
      router.push(`/lessons/${allLessons[currentIndex + 1].id}`);
    }
  };

  const goToPrevLesson = () => {
    const currentIndex = allLessons.findIndex(l => l.id === lesson?.id);
    if (currentIndex > 0) {
      router.push(`/lessons/${allLessons[currentIndex - 1].id}`);
    }
  };

  const currentLessonIndex = allLessons.findIndex(l => l.id === lesson?.id);
  const hasNext = currentLessonIndex < allLessons.length - 1;
  const hasPrev = currentLessonIndex > 0;

  // Memoize sanitized content for performance
  const sanitizedContent = useMemo(() => {
    if (!lesson?.content) return '';
    return sanitizeHtml(lesson.content);
  }, [lesson?.content]);

  // Memoize YouTube embed URL
  const videoEmbedUrl = useMemo(() => {
    if (!lesson?.videoUrl) return null;
    if (isYouTubeUrl(lesson.videoUrl)) {
      return getYouTubeEmbedUrl(lesson.videoUrl);
    }
    return lesson.videoUrl;
  }, [lesson?.videoUrl]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <LoadingSpinner text={t.loading} />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">{t.lessonNotFound}</h2>
          <Link href="/courses" className="btn btn-primary">
            {t.back}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href={`/courses/${lesson.courseId}`}
                className="p-2 text-gray-600 hover:text-blue-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <div>
                <p className="text-sm text-gray-500">{t.lesson} {lesson.order}</p>
                <h1 className="text-xl font-bold text-gray-900">{lesson.title}</h1>
              </div>
            </div>

            {user?.role === 'STUDENT' && !isCompleted && (
              <button
                onClick={handleMarkComplete}
                disabled={completing}
                className="btn btn-primary"
              >
                {completing ? t.loading : t.markAsCompleted}
              </button>
            )}

            {isCompleted && (
              <div className="flex items-center space-x-2 text-green-600">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium">{t.completed}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="card mb-6">
              {lesson.videoUrl && videoEmbedUrl && (
                <div className="aspect-video bg-gray-900 mb-6 relative">
                  {!videoError ? (
                    isYouTubeUrl(lesson.videoUrl) ? (
                      <iframe
                        src={videoEmbedUrl}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title={lesson.title}
                        onError={() => setVideoError(true)}
                      />
                    ) : (
                      <video
                        src={videoEmbedUrl}
                        controls
                        className="w-full h-full"
                        onError={() => setVideoError(true)}
                      >
                        {t.videoNotSupported}
                      </video>
                    )
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-white">
                      <svg className="w-16 h-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <p className="text-lg">
                        {t.failedToLoadVideo}
                      </p>
                      {isYouTubeUrl(lesson.videoUrl) && (
                        <a
                          href={lesson.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 text-blue-400 hover:text-blue-300 underline"
                        >
                          {t.openOnYouTube}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="p-6">
                <div className="prose max-w-none">
                  <div dangerouslySetInnerHTML={{ __html: sanitizedContent }} />
                </div>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <button
                onClick={goToPrevLesson}
                disabled={!hasPrev}
                className={`btn ${hasPrev ? 'btn-secondary' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
              >
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                {t.previous}
              </button>

              <button
                onClick={goToNextLesson}
                disabled={!hasNext}
                className={`btn ${hasNext ? 'btn-primary' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
              >
                {t.next}
                <svg className="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Sidebar - Lessons List */}
          <div className="lg:col-span-1">
            <div className="card sticky top-24">
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">{t.courseContent}</h3>
                <div className="space-y-2 max-h-[600px] overflow-y-auto">
                  {allLessons.map((l, index) => (
                    <Link
                      key={l.id}
                      href={`/lessons/${l.id}`}
                      className={`block p-3 rounded-lg transition-all ${
                        l.id === lesson.id
                          ? 'bg-blue-50 border-2 border-blue-500'
                          : 'border-2 border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold ${
                          l.id === lesson.id
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {l.order}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-medium truncate ${
                            l.id === lesson.id ? 'text-blue-900' : 'text-gray-900'
                          }`}>
                            {l.title}
                          </p>
                          <p className="text-xs text-gray-500">{l.duration} min</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
