'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/lib/translations';
import api from '@/lib/api';
import { Test, Question } from '@/types';
import LoadingSpinner from '@/components/LoadingSpinner';
import ProgressBar from '@/components/ProgressBar';
import toast from 'react-hot-toast';

export default function TakeTestPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { language } = useLanguage();
  const t = translations[language];

  const [test, setTest] = useState<Test | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (user) {
      fetchTest();
    }
  }, [params.id, user]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && test) {
      handleSubmit();
    }
  }, [timeLeft]);

  const fetchTest = async () => {
    try {
      const testRes = await api.get(`/tests/${params.id}`);
      setTest(testRes.data);
      setQuestions(testRes.data.questions || []);
      setTimeLeft(testRes.data.duration * 60);
    } catch (error) {
      console.error('Error fetching test:', error);
      toast.error(t.errorOccurred);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionId: string, answerIndex: number) => {
    setAnswers({ ...answers, [questionId]: answerIndex });
  };

  const handleSubmit = async () => {
    if (!test) return;

    const unansweredQuestions = questions.filter(q => !(q.id in answers));
    if (unansweredQuestions.length > 0 && timeLeft > 0) {
      if (!confirm(`${t.youHave} ${unansweredQuestions.length} ${t.unansweredQuestions}`)) {
        return;
      }
    }

    try {
      setSubmitting(true);

      const answerArray = Object.entries(answers).map(([questionId, selectedAnswer]) => ({
        questionId,
        selectedAnswer
      }));

      const response = await api.post(`/tests/${params.id}/submit`, { answers: answerArray });

      toast.success(t.testSubmitted);
      router.push(`/tests/${params.id}/results?attemptId=${response.data.id}`);
    } catch (error: any) {
      console.error('Error submitting test:', error);
      toast.error(error.response?.data?.error || t.errorOccurred);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const answeredCount = Object.keys(answers).length;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <LoadingSpinner text={t.loading} />
      </div>
    );
  }

  if (!test) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">{t.testNotFound}</h2>
          <button onClick={() => router.back()} className="btn btn-primary">
            {t.back}
          </button>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">{t.noQuestionsAvailable}</h2>
          <p className="text-gray-600 mb-6">{t.noQuestionsYet}</p>
          <button onClick={() => router.back()} className="btn btn-primary">
            {t.back}
          </button>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-40 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{test.title}</h1>
              <p className="text-sm text-gray-600">{t.question} {currentQuestion + 1} {language === 'ru' ? 'из' : 'of'} {questions.length}</p>
            </div>

            <div className={`text-2xl font-bold ${timeLeft < 300 ? 'text-red-600' : 'text-blue-600'}`}>
              {formatTime(timeLeft)}
            </div>
          </div>

          <ProgressBar progress={progress} showPercentage={false} height="h-3" />

          <div className="flex items-center justify-between mt-3 text-sm text-gray-600">
            <span>{t.answered}: {answeredCount}/{questions.length}</span>
            <span>{t.passing}: {test.passingScore}%</span>
          </div>
        </div>
      </div>

      {/* Question */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="card p-8 mb-6">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="badge badge-primary">Question {currentQuestion + 1}</span>
              <span className="text-sm text-gray-600">{currentQ.points} points</span>
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">{currentQ.question}</h2>
          </div>

          <div className="space-y-3">
            {currentQ.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(currentQ.id, index)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                  answers[currentQ.id] === index
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                    answers[currentQ.id] === index
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {String.fromCharCode(65 + index)}
                  </div>
                  <span className="text-gray-900 font-medium">{option}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
            disabled={currentQuestion === 0}
            className={`btn ${currentQuestion === 0 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'btn-secondary'}`}
          >
            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            {t.previous}
          </button>

          {currentQuestion < questions.length - 1 ? (
            <button
              onClick={() => setCurrentQuestion(currentQuestion + 1)}
              className="btn btn-primary"
            >
              {t.next}
              <svg className="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="btn btn-primary px-8"
            >
              {submitting ? <LoadingSpinner size="sm" /> : t.submitTest}
            </button>
          )}
        </div>

        {/* Question Grid */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Question Navigator</h3>
          <div className="grid grid-cols-8 gap-2">
            {questions.map((q, index) => (
              <button
                key={q.id}
                onClick={() => setCurrentQuestion(index)}
                className={`aspect-square rounded-lg font-semibold transition-all ${
                  index === currentQuestion
                    ? 'bg-blue-600 text-white ring-4 ring-blue-200'
                    : answers[q.id] !== undefined
                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full btn btn-primary"
            >
              {submitting ? <LoadingSpinner size="sm" /> : `${t.submitTest} (${answeredCount}/${questions.length} answered)`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
