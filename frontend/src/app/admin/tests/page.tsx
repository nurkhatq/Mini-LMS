'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/lib/translations';
import api from '@/lib/api';
import { Test } from '@/types';
import LoadingSpinner from '@/components/LoadingSpinner';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminTestsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { language } = useLanguage();
  const t = translations[language];

  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      router.push('/dashboard');
      return;
    }
    fetchTests();
  }, [user]);

  const fetchTests = async () => {
    try {
      const coursesRes = await api.get('/courses');
      const allTests: Test[] = [];

      for (const course of coursesRes.data) {
        const testsRes = await api.get(`/tests/course/${course.id}`);
        allTests.push(...testsRes.data);
      }

      setTests(allTests);
    } catch (error) {
      console.error('Error fetching tests:', error);
      toast.error(t.errorOccurred);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePublish = async (testId: string, currentStatus: boolean) => {
    try {
      await api.put(`/tests/${testId}`, { published: !currentStatus });
      toast.success(currentStatus ? 'Test unpublished' : 'Test published');
      fetchTests();
    } catch (error) {
      console.error('Error toggling publish:', error);
      toast.error(t.errorOccurred);
    }
  };

  const handleDeleteTest = async (testId: string) => {
    if (!confirm('Are you sure you want to delete this test?')) return;

    try {
      await api.delete(`/tests/${testId}`);
      toast.success('Test deleted successfully');
      fetchTests();
    } catch (error) {
      console.error('Error deleting test:', error);
      toast.error(t.errorOccurred);
    }
  };

  if (user?.role !== 'ADMIN') {
    return null;
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <LoadingSpinner text={t.loading} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <Link href="/admin" className="btn btn-secondary mb-4">
          <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t.back}
        </Link>
        <h1 className="text-4xl font-bold gradient-text mb-2">{t.manageTests}</h1>
        <p className="text-gray-600">Oversee all tests and quizzes</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <div className="card p-4 text-center">
          <div className="text-3xl font-bold text-blue-600">{tests.length}</div>
          <div className="text-sm text-gray-600">Total Tests</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-3xl font-bold text-green-600">
            {tests.filter(t => t.published).length}
          </div>
          <div className="text-sm text-gray-600">Published</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-3xl font-bold text-purple-600">
            {tests.reduce((sum, t) => sum + (t._count?.attempts || 0), 0)}
          </div>
          <div className="text-sm text-gray-600">Total Attempts</div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Test</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Course</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Questions</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Duration</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Attempts</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {tests.map((test) => (
                <tr key={test.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-gray-900">{test.title}</div>
                    <div className="text-sm text-gray-500">Passing: {test.passingScore}%</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {test.course?.title}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {test._count?.questions || 0}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {test.duration} min
                  </td>
                  <td className="px-6 py-4">
                    <span className={`badge text-xs ${test.published ? 'badge-success' : 'bg-yellow-100 text-yellow-700'}`}>
                      {test.published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {test._count?.attempts || 0}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => handleTogglePublish(test.id, test.published)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                        title={test.published ? 'Unpublish' : 'Publish'}
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteTest(test.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        title="Delete"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {tests.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No tests found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
