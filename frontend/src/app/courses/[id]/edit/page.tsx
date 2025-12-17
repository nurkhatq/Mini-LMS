'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/lib/translations';
import api from '@/lib/api';
import { Course, Lesson } from '@/types';
import toast from 'react-hot-toast';
import LoadingSpinner from '@/components/LoadingSpinner';
import Modal from '@/components/Modal';

export default function EditCoursePage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { language } = useLanguage();
  const t = translations[language];

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    level: 'BEGINNER',
    duration: 1,
    published: false
  });
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [lessonForm, setLessonForm] = useState({
    title: '',
    content: '',
    videoUrl: '',
    order: 1,
    duration: 30
  });

  useEffect(() => {
    if (user) {
      fetchCourse();
    }
  }, [params.id, user]);

  const fetchCourse = async () => {
    try {
      const [courseRes, lessonsRes] = await Promise.all([
        api.get(`/courses/${params.id}`),
        api.get(`/lessons/course/${params.id}`)
      ]);

      setCourse(courseRes.data);
      setLessons(lessonsRes.data);
      setFormData({
        title: courseRes.data.title,
        description: courseRes.data.description,
        category: courseRes.data.category,
        level: courseRes.data.level,
        duration: courseRes.data.duration,
        published: courseRes.data.published
      });
    } catch (error) {
      console.error('Error fetching course:', error);
      toast.error(t.errorOccurred);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCourse = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);

      await api.put(`/courses/${params.id}`, formData);

      if (thumbnail) {
        const formDataWithFile = new FormData();
        formDataWithFile.append('thumbnail', thumbnail);
        await api.post(`/courses/${params.id}/thumbnail`, formDataWithFile, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      toast.success(t.courseUpdated);
      router.push(`/courses/${params.id}`);
    } catch (error: any) {
      console.error('Error updating course:', error);
      toast.error(error.response?.data?.error || t.errorOccurred);
    } finally {
      setSaving(false);
    }
  };

  const handleAddLesson = () => {
    setEditingLesson(null);
    setLessonForm({
      title: '',
      content: '',
      videoUrl: '',
      order: lessons.length + 1,
      duration: 30
    });
    setShowLessonModal(true);
  };

  const handleEditLesson = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setLessonForm({
      title: lesson.title,
      content: lesson.content,
      videoUrl: lesson.videoUrl || '',
      order: lesson.order,
      duration: lesson.duration
    });
    setShowLessonModal(true);
  };

  const handleSaveLesson = async () => {
    try {
      if (editingLesson) {
        await api.put(`/lessons/${editingLesson.id}`, {
          ...lessonForm,
          courseId: params.id
        });
        toast.success('Lesson updated successfully');
      } else {
        await api.post('/lessons', {
          ...lessonForm,
          courseId: params.id
        });
        toast.success('Lesson created successfully');
      }

      setShowLessonModal(false);
      fetchCourse();
    } catch (error: any) {
      console.error('Error saving lesson:', error);
      toast.error(error.response?.data?.error || t.errorOccurred);
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!confirm('Are you sure you want to delete this lesson?')) return;

    try {
      await api.delete(`/lessons/${lessonId}`);
      toast.success('Lesson deleted successfully');
      fetchCourse();
    } catch (error) {
      console.error('Error deleting lesson:', error);
      toast.error(t.errorOccurred);
    }
  };

  const handleDeleteCourse = async () => {
    if (!confirm('Are you sure you want to delete this course? This action cannot be undone.')) return;

    try {
      await api.delete(`/courses/${params.id}`);
      toast.success(t.courseDeleted);
      router.push('/dashboard');
    } catch (error) {
      console.error('Error deleting course:', error);
      toast.error(t.errorOccurred);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <LoadingSpinner text={t.loading} />
      </div>
    );
  }

  if (!course || (course.instructorId !== user?.id && user?.role !== 'ADMIN')) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-6">You don't have permission to edit this course</p>
          <button onClick={() => router.back()} className="btn btn-primary">
            {t.back}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <button onClick={() => router.back()} className="btn btn-secondary mb-4">
          <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t.back}
        </button>
        <h1 className="text-4xl font-bold gradient-text">{t.edit} Course</h1>
        <p className="text-gray-600 mt-2">Update course details and manage lessons</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Course Details Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleUpdateCourse} className="card p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Course Details</h2>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                {t.courseTitle} *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="input"
                required
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                {t.courseDescription} *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input min-h-[120px]"
                required
              />
            </div>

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

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Thumbnail
              </label>
              {course.thumbnail && !thumbnail && (
                <div className="mb-4">
                  <img
                    src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${course.thumbnail}`}
                    alt="Current thumbnail"
                    className="max-h-48 rounded-lg"
                  />
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setThumbnail(e.target.files?.[0] || null)}
                className="input"
              />
            </div>

            <div className="mb-6">
              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={formData.published}
                  onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                  className="w-5 h-5 text-blue-600 rounded"
                />
                <span className="text-sm font-semibold text-gray-700">Published</span>
              </label>
            </div>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={handleDeleteCourse}
                className="btn bg-red-600 text-white hover:bg-red-700"
              >
                {t.delete} Course
              </button>
              <div className="flex space-x-4">
                <button type="button" onClick={() => router.back()} className="btn btn-secondary">
                  {t.cancel}
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <LoadingSpinner size="sm" /> : t.save}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Lessons Management */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">{t.lessons}</h3>
              <button onClick={handleAddLesson} className="btn btn-primary text-sm">
                + Add
              </button>
            </div>

            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {lessons.map((lesson) => (
                <div key={lesson.id} className="p-3 rounded-lg border-2 border-gray-200 hover:border-blue-300 transition-all">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 text-sm">{lesson.order}. {lesson.title}</p>
                      <p className="text-xs text-gray-500">{lesson.duration} min</p>
                    </div>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleEditLesson(lesson)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteLesson(lesson.id)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Lesson Modal */}
      <Modal
        isOpen={showLessonModal}
        onClose={() => setShowLessonModal(false)}
        title={editingLesson ? 'Edit Lesson' : 'Add Lesson'}
        size="lg"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Title *</label>
            <input
              type="text"
              value={lessonForm.title}
              onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
              className="input"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Content *</label>
            <textarea
              value={lessonForm.content}
              onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
              className="input min-h-[200px]"
              placeholder="Write lesson content here..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Video URL (optional)</label>
            <input
              type="url"
              value={lessonForm.videoUrl}
              onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
              className="input"
              placeholder="https://youtube.com/watch?v=..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Order *</label>
              <input
                type="number"
                min="1"
                value={lessonForm.order}
                onChange={(e) => setLessonForm({ ...lessonForm, order: parseInt(e.target.value) })}
                className="input"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Duration (min) *</label>
              <input
                type="number"
                min="1"
                value={lessonForm.duration}
                onChange={(e) => setLessonForm({ ...lessonForm, duration: parseInt(e.target.value) })}
                className="input"
                required
              />
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-4">
            <button
              type="button"
              onClick={() => setShowLessonModal(false)}
              className="btn btn-secondary"
            >
              {t.cancel}
            </button>
            <button
              type="button"
              onClick={handleSaveLesson}
              className="btn btn-primary"
            >
              {t.save}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
