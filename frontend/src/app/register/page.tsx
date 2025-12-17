'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';

export default function RegisterPage() {
  const [formData, setFormData] = useState({ email: '', password: '', firstName: '', lastName: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { t, language, setLanguage } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(formData);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold gradient-text mb-2">Mini LMS</h1>
          <h2 className="text-2xl font-bold">{t('registerTitle')}</h2>
          <button onClick={() => setLanguage(language === 'en' ? 'ru' : 'en')} className="mt-4 text-sm text-gray-600 hover:text-primary-600">
            {language === 'en' ? '🇷🇺 Русский' : '🇬🇧 English'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="card p-8 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">{t('firstName')}</label>
              <input type="text" required value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} className="input" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">{t('lastName')}</label>
              <input type="text" required value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} className="input" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">{t('email')}</label>
            <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="input" placeholder="your@email.com" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">{t('password')}</label>
            <input type="password" required value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="input" placeholder="••••••••" />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading ? t('loading') : t('register')}
          </button>

          <p className="text-center text-sm">
            {t('alreadyHaveAccount')}{' '}
            <Link href="/login" className="text-primary-600 hover:text-primary-700 font-medium">{t('login')}</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
