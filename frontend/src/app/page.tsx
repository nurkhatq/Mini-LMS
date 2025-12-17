'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/lib/translations';
import Link from 'next/link';
import api from '@/lib/api';
import { Course } from '@/types';
import CourseCard from '@/components/CourseCard';

export default function Home() {
  const router = useRouter();
  const { user } = useAuth();
  const { language, setLanguage } = useLanguage();
  const t = translations[language];
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await api.get('/courses?published=true');
      setCourses(response.data.slice(0, 6));
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    }
  };

  return (
    <div className="min-h-screen">

      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 via-secondary-500/10 to-transparent"></div>
        
        <div className="max-w-7xl mx-auto relative">
          <div className="text-center space-y-6">
            <h1 className="text-6xl font-bold">
              <span className="gradient-text">{t.heroTitle1}</span>
              <br />
              <span>{t.heroTitle2}</span>
            </h1>

            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {t.heroSubtitle}
            </p>
            
            <div className="flex gap-4 justify-center">
              <Link href="/register" className="btn btn-primary px-8 py-4 text-lg">
                {t.register}
              </Link>
              <Link href="/courses" className="btn btn-secondary px-8 py-4 text-lg">
                {t.courses}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12">{t.courses}</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/courses" className="btn btn-primary px-8">
              {t.viewAllCourses}
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 mt-20">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-lg font-bold mb-2">{t.miniLMS}</p>
          <p className="text-gray-400">{t.footerCopyright}</p>
        </div>
      </footer>
    </div>
  );
}
