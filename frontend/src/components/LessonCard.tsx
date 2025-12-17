'use client';

import { Lesson } from '@/types';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/lib/translations';

interface LessonCardProps {
  lesson: Lesson;
  completed?: boolean;
  onClick: () => void;
}

export default function LessonCard({ lesson, completed = false, onClick }: LessonCardProps) {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <button
      onClick={onClick}
      className="w-full text-left p-4 rounded-xl border-2 border-gray-200 hover:border-blue-500 hover:shadow-lg transition-all group bg-white"
    >
      <div className="flex items-start space-x-4">
        <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${
          completed ? 'bg-green-100' : 'bg-blue-100'
        } group-hover:scale-110 transition-transform`}>
          {completed ? (
            <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors mb-1">
            {lesson.order}. {lesson.title}
          </h3>
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{lesson.duration} min</span>
            </div>
            {lesson.videoUrl && (
              <div className="flex items-center space-x-1">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span>Video</span>
              </div>
            )}
          </div>
        </div>

        {completed && (
          <div className="flex-shrink-0">
            <span className="badge badge-success">{t.completed}</span>
          </div>
        )}
      </div>
    </button>
  );
}
