'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { t, language, setLanguage } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold gradient-text mb-2">Mini LMS</h1>
          <h2 className="text-2xl font-bold">{t('loginTitle')}</h2>
          <button onClick={() => setLanguage(language === 'en' ? 'ru' : 'en')} className="mt-4 text-sm text-gray-600 hover:text-primary-600">
            {language === 'en' ? '🇷🇺 Русский' : '🇬🇧 English'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="card p-8 space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">{t('email')}</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="your@email.com" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">{t('password')}</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input" placeholder="••••••••" />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading ? t('loading') : t('login')}
          </button>

          <p className="text-center text-sm">
            {t('dontHaveAccount')}{' '}
            <Link href="/register" className="text-primary-600 hover:text-primary-700 font-medium">{t('register')}</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
