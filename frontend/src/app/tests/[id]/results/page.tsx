'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/lib/translations';
import api from '@/lib/api';
import { TestAttempt, Test } from '@/types';
import LoadingSpinner from '@/components/LoadingSpinner';
import ProgressBar from '@/components/ProgressBar';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function TestResultsPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { language } = useLanguage();
  const t = translations[language];

  const [attempt, setAttempt] = useState<TestAttempt | null>(null);
  const [test, setTest] = useState<Test | null>(null);
  const [certificate, setCertificate] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchResults();
    }
  }, [params.id, user]);

  const fetchResults = async () => {
    try {
      const attemptId = searchParams.get('attemptId');

      const testRes = await api.get(`/tests/${params.id}`);
      setTest(testRes.data);

      let attemptData;
      if (attemptId) {
        const attemptsRes = await api.get(`/tests/${params.id}/attempts`);
        attemptData = attemptsRes.data.find((a: TestAttempt) => a.id === attemptId);
      } else {
        const attemptsRes = await api.get(`/tests/${params.id}/attempts`);
        attemptData = attemptsRes.data[0];
      }

      setAttempt(attemptData);

      if (attemptData?.passed) {
        try {
          const certsRes = await api.get('/certificates/my-certificates');
          const cert = certsRes.data.find((c: any) => c.attemptId === attemptData.id);
          setCertificate(cert);
        } catch (error) {
          console.error('Error fetching certificate:', error);
        }
      }
    } catch (error) {
      console.error('Error fetching results:', error);
      toast.error(t.errorOccurred);
    } finally {
      setLoading(false);
    }
  };

  const downloadCertificate = async () => {
    if (!certificate) return;

    try {
      const response = await api.get(`/certificates/${certificate.id}/pdf`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `certificate-${certificate.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Certificate downloaded');
    } catch (error) {
      console.error('Error downloading certificate:', error);
      toast.error('Failed to download certificate');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <LoadingSpinner text={t.loading} />
      </div>
    );
  }

  if (!attempt || !test) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">No results found</h2>
          <button onClick={() => router.back()} className="btn btn-primary">
            {t.back}
          </button>
        </div>
      </div>
    );
  }

  const scorePercentage = Math.round(attempt.score);
  const passed = attempt.passed;
  const totalQuestions = attempt.answers?.length || 0;
  const correctAnswers = attempt.answers?.filter((a: any) => a.isCorrect).length || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-6 ${
            passed ? 'bg-green-100' : 'bg-red-100'
          }`}>
            {passed ? (
              <svg className="w-12 h-12 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="w-12 h-12 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
          </div>

          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {passed ? 'Congratulations!' : 'Test Completed'}
          </h1>
          <p className="text-xl text-gray-600">
            {passed ? 'You passed the test!' : 'Keep practicing to improve your score'}
          </p>
        </div>

        {/* Score Card */}
        <div className="card p-8 mb-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-baseline space-x-2 mb-4">
              <span className={`text-6xl font-bold ${passed ? 'text-green-600' : 'text-red-600'}`}>
                {scorePercentage}%
              </span>
            </div>
            <p className="text-gray-600">Your Score</p>
          </div>

          <ProgressBar
            progress={scorePercentage}
            color={passed ? 'green' : 'red'}
            height="h-4"
            showPercentage={false}
          />

          <div className="grid md:grid-cols-3 gap-6 mt-8">
            <div className="text-center p-4 rounded-xl bg-gray-50">
              <div className="text-3xl font-bold text-gray-900">{correctAnswers}/{totalQuestions}</div>
              <div className="text-sm text-gray-600 mt-1">Correct Answers</div>
            </div>

            <div className="text-center p-4 rounded-xl bg-gray-50">
              <div className="text-3xl font-bold text-gray-900">{test.passingScore}%</div>
              <div className="text-sm text-gray-600 mt-1">Passing Score</div>
            </div>

            <div className="text-center p-4 rounded-xl bg-gray-50">
              <div className={`text-3xl font-bold ${passed ? 'text-green-600' : 'text-red-600'}`}>
                {passed ? t.passed : t.failed}
              </div>
              <div className="text-sm text-gray-600 mt-1">Status</div>
            </div>
          </div>
        </div>

        {/* Certificate */}
        {certificate && (
          <div className="card p-8 mb-8 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-gray-900">{t.certificate} Available!</h3>
                <p className="text-gray-600">Download your certificate of completion</p>
              </div>
            </div>

            <div className="flex space-x-4">
              <button onClick={downloadCertificate} className="flex-1 btn btn-primary">
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                {t.downloadCertificate}
              </button>
              <Link href="/certificates" className="flex-1 btn btn-secondary text-center">
                {t.viewCertificate}
              </Link>
            </div>
          </div>
        )}

        {/* Detailed Results */}
        <div className="card p-8 mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Detailed Results</h3>
          <div className="space-y-4">
            {attempt.answers?.map((answer: any, index: number) => (
              <div
                key={answer.id}
                className={`p-4 rounded-xl border-2 ${
                  answer.isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="font-semibold text-gray-900">Question {index + 1}</span>
                  <div className={`badge ${answer.isCorrect ? 'badge-success' : 'bg-red-100 text-red-700'}`}>
                    {answer.isCorrect ? 'Correct' : 'Incorrect'}
                  </div>
                </div>
                <p className="text-gray-700 mb-3">{answer.question?.question}</p>
                <div className="grid gap-2">
                  {answer.question?.options.map((option: string, optIndex: number) => (
                    <div
                      key={optIndex}
                      className={`p-3 rounded-lg ${
                        optIndex === answer.question.correctAnswer
                          ? 'bg-green-100 border-2 border-green-500'
                          : optIndex === answer.selectedAnswer
                          ? 'bg-red-100 border-2 border-red-500'
                          : 'bg-white border border-gray-200'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <span className="font-semibold text-gray-700">
                          {String.fromCharCode(65 + optIndex)}.
                        </span>
                        <span>{option}</span>
                        {optIndex === answer.question.correctAnswer && (
                          <svg className="w-5 h-5 text-green-600 ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link href={`/courses/${test.course?.id}`} className="flex-1 btn btn-secondary text-center">
            Back to Course
          </Link>
          {!passed && (
            <Link href={`/tests/${params.id}/take`} className="flex-1 btn btn-primary text-center">
              Retake Test
            </Link>
          )}
          <Link href="/dashboard" className="flex-1 btn btn-secondary text-center">
            {t.dashboard}
          </Link>
        </div>
      </div>
    </div>
  );
}
