'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/lib/translations';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function CreateCoursePage() {
  const router = useRouter();
  const { user } = useAuth();
  const { language } = useLanguage();
  const t = translations[language];

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    level: 'BEGINNER',
    duration: 1,
    published: false
  });
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (user?.role !== 'TEACHER' && user?.role !== 'ADMIN') {
      toast.error('Only teachers and admins can create courses');
      return;
    }

    try {
      setLoading(true);

      const courseRes = await api.post('/courses', formData);
      const courseId = courseRes.data.id;

      if (thumbnail) {
        const formData = new FormData();
        formData.append('thumbnail', thumbnail);
        await api.post(`/courses/${courseId}/thumbnail`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      toast.success(t.courseCreated);
      router.push(`/courses/${courseId}`);
    } catch (error: any) {
      console.error('Error creating course:', error);
      toast.error(error.response?.data?.error || t.errorOccurred);
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== 'TEACHER' && user?.role !== 'ADMIN') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-6">Only teachers and admins can create courses</p>
          <button onClick={() => router.back()} className="btn btn-primary">
            {t.back}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <button onClick={() => router.back()} className="btn btn-secondary mb-4">
          <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t.back}
        </button>
        <h1 className="text-4xl font-bold gradient-text">{t.createCourse}</h1>
        <p className="text-gray-600 mt-2">Create a new course for your students</p>
      </div>

      <form onSubmit={handleSubmit} className="card p-8">
        {/* Title */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            {t.courseTitle} *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="input"
            placeholder="e.g., Introduction to Web Development"
            required
          />
        </div>

        {/* Description */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            {t.courseDescription} *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="input min-h-[120px]"
            placeholder="Describe what students will learn in this course..."
            required
          />
        </div>

        {/* Category and Level */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {t.category} *
            </label>
            <input
              type="text"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="input"
              placeholder="e.g., Programming, Design, Business"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {t.level} *
            </label>
            <select
              value={formData.level}
              onChange={(e) => setFormData({ ...formData, level: e.target.value })}
              className="input"
              required
            >
              <option value="BEGINNER">{t.beginner}</option>
              <option value="INTERMEDIATE">{t.intermediate}</option>
              <option value="ADVANCED">{t.advanced}</option>
            </select>
          </div>
        </div>

        {/* Duration */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            {t.duration} (hours) *
          </label>
          <input
            type="number"
            min="1"
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
            className="input"
            required
          />
        </div>

        {/* Thumbnail */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Course Thumbnail
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-500 transition-colors">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setThumbnail(e.target.files?.[0] || null)}
              className="hidden"
              id="thumbnail-upload"
            />
            <label htmlFor="thumbnail-upload" className="cursor-pointer">
              {thumbnail ? (
                <div>
                  <img
                    src={URL.createObjectURL(thumbnail)}
                    alt="Thumbnail preview"
                    className="max-h-48 mx-auto rounded-lg mb-2"
                  />
                  <p className="text-sm text-blue-600">{thumbnail.name}</p>
                </div>
              ) : (
                <div>
                  <svg className="w-12 h-12 text-gray-400 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-sm text-gray-600">Click to upload thumbnail image</p>
                </div>
              )}
            </label>
          </div>
        </div>

        {/* Published */}
        <div className="mb-6">
          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.published}
              onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
              className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm font-semibold text-gray-700">
              Publish course immediately
            </span>
          </label>
          <p className="text-xs text-gray-500 ml-8 mt-1">
            If unchecked, the course will be saved as a draft
          </p>
        </div>

        {/* Submit */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="btn btn-secondary"
            disabled={loading}
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? <LoadingSpinner size="sm" /> : t.create}
          </button>
        </div>
      </form>
    </div>
  );
}
