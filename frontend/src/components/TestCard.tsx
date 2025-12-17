'use client';

import Link from 'next/link';
import { Test } from '@/types';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/lib/translations';

interface TestCardProps {
  test: Test;
  courseId?: string;
  lastAttempt?: {
    score: number;
    passed: boolean;
    completedAt: string;
  };
}

export default function TestCard({ test, courseId, lastAttempt }: TestCardProps) {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900 mb-2">{test.title}</h3>
            {test.description && (
              <p className="text-sm text-gray-600 line-clamp-2">{test.description}</p>
            )}
          </div>
          {test.published ? (
            <span className="badge badge-success ml-4">{t.published}</span>
          ) : (
            <span className="badge bg-gray-100 text-gray-700 ml-4">{t.draft}</span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{test._count?.questions || 0} {t.questions}</span>
          </div>

          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{test.duration} {t.min}</span>
          </div>

          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{t.passingScore}: {test.passingScore}%</span>
          </div>

          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span>{test._count?.attempts || 0} {t.attempts}</span>
          </div>
        </div>

        {lastAttempt && (
          <div className={`p-3 rounded-lg mb-4 ${lastAttempt.passed ? 'bg-green-50' : 'bg-red-50'}`}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">{t.lastAttempt}:</span>
              <div className="flex items-center space-x-2">
                <span className={`text-sm font-bold ${lastAttempt.passed ? 'text-green-700' : 'text-red-700'}`}>
                  {lastAttempt.score}%
                </span>
                <span className={`badge ${lastAttempt.passed ? 'badge-success' : 'bg-red-100 text-red-700'}`}>
                  {lastAttempt.passed ? t.passed : t.failed}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="flex space-x-3">
          <Link
            href={`/tests/${test.id}/take`}
            className="flex-1 btn btn-primary text-center"
          >
            {t.takeTest}
          </Link>
          {lastAttempt && (
            <Link
              href={`/tests/${test.id}/results`}
              className="flex-1 btn btn-secondary text-center"
            >
              {t.viewResults}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
