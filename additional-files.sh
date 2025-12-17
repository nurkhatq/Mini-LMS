#!/bin/bash

# Courses listing page
cat > frontend/src/app/courses/page.tsx << 'EOF'
'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';
import api from '@/lib/api';
import { Course } from '@/types';

export default function CoursesPage() {
  const { t } = useLanguage();
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await api.get('/courses?published=true');
      setCourses(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = courses.filter(course =>
    course.title.toLowerCase().includes(search.toLowerCase()) ||
    course.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">{t('allCourses')}</h1>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="input max-w-md"
          />
        </div>

        {loading ? (
          <p>{t('loading')}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map((course) => (
              <Link key={course.id} href={`/courses/${course.id}`} className="card card-hover">
                <div className="h-48 bg-gradient-to-br from-primary-400 to-secondary-400"></div>
                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="badge badge-primary">{course.category}</span>
                    <span className="badge badge-success">{course.level}</span>
                  </div>
                  <h3 className="text-xl font-bold">{course.title}</h3>
                  <p className="text-gray-600 line-clamp-2">{course.description}</p>
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>{course._count?.lessons || 0} {t('lessons')}</span>
                      <span>{course.duration}h</span>
                    </div>
                    <span className="text-primary-600 font-medium">{t('enroll')} →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
EOF

# Admin users page
mkdir -p frontend/src/app/admin/users
cat > frontend/src/app/admin/users/page.tsx << 'EOF'
'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { User } from '@/types';
import toast from 'react-hot-toast';

export default function AdminUsersPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      router.push('/dashboard');
      return;
    }
    fetchUsers();
  }, [user]);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await api.patch(`/users/${userId}/role`, { role: newRole });
      toast.success('Role updated successfully');
      fetchUsers();
    } catch (error) {
      toast.error('Failed to update role');
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/users/${userId}`);
      toast.success('User deleted successfully');
      fetchUsers();
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  if (loading) return <div className="p-8">{t('loading')}</div>;

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">{t('manageUsers')}</h1>

        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">{t('email')}</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">{t('firstName')}</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">{t('lastName')}</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">{t('role')}</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-6 py-4 text-sm">{u.email}</td>
                  <td className="px-6 py-4 text-sm">{u.firstName}</td>
                  <td className="px-6 py-4 text-sm">{u.lastName}</td>
                  <td className="px-6 py-4 text-sm">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="px-3 py-1 border rounded-lg"
                    >
                      <option value="STUDENT">Student</option>
                      <option value="TEACHER">Teacher</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <button onClick={() => handleDelete(u.id)} className="text-red-600 hover:text-red-700">
                      {t('delete')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
EOF

# Backend .gitignore
cat > backend/.gitignore << 'EOF'
node_modules/
.env
uploads/
*.log
.DS_Store
EOF

# Frontend .gitignore
cat > frontend/.gitignore << 'EOF'
node_modules/
.next/
out/
build/
.env.local
.env.development.local
.env.test.local
.env.production.local
.DS_Store
*.log
EOF

echo "Additional files created!"
