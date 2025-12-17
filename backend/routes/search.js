const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Global search across courses, users, and tests
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { q, type } = req.query;

    if (!q) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const results = {};

    // Search courses
    if (!type || type === 'courses') {
      results.courses = await prisma.course.findMany({
        where: {
          AND: [
            { published: true },
            {
              OR: [
                { title: { contains: q, mode: 'insensitive' } },
                { description: { contains: q, mode: 'insensitive' } },
                { category: { contains: q, mode: 'insensitive' } },
              ],
            },
          ],
        },
        include: {
          instructor: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
          _count: {
            select: {
              lessons: true,
              enrollments: true,
            },
          },
        },
        take: 10,
      });
    }

    // Search users (Admin/Teacher only)
    if ((!type || type === 'users') && ['ADMIN', 'TEACHER'].includes(req.user.role)) {
      results.users = await prisma.user.findMany({
        where: {
          OR: [
            { firstName: { contains: q, mode: 'insensitive' } },
            { lastName: { contains: q, mode: 'insensitive' } },
            { email: { contains: q, mode: 'insensitive' } },
          ],
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
          avatar: true,
        },
        take: 10,
      });
    }

    // Search tests (enrolled courses only for students)
    if (!type || type === 'tests') {
      const where = {
        AND: [
          { published: true },
          {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { description: { contains: q, mode: 'insensitive' } },
            ],
          },
        ],
      };

      // For students, only show tests from enrolled courses
      if (req.user.role === 'STUDENT') {
        const enrolledCourses = await prisma.enrollment.findMany({
          where: { userId: req.user.id },
          select: { courseId: true },
        });
        
        where.AND.push({
          courseId: { in: enrolledCourses.map(e => e.courseId) },
        });
      }

      results.tests = await prisma.test.findMany({
        where,
        include: {
          course: {
            select: {
              id: true,
              title: true,
            },
          },
          _count: {
            select: {
              questions: true,
            },
          },
        },
        take: 10,
      });
    }

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search courses only
router.get('/courses', async (req, res) => {
  try {
    const { q, category, level } = req.query;

    const where = { published: true };

    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (category) {
      where.category = category;
    }

    if (level) {
      where.level = level;
    }

    const courses = await prisma.course.findMany({
      where,
      include: {
        instructor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            lessons: true,
            enrollments: true,
          },
        },
      },
      take: 20,
    });

    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get search suggestions
router.get('/suggestions', async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.length < 2) {
      return res.json([]);
    }

    // Get course titles and categories
    const courses = await prisma.course.findMany({
      where: {
        published: true,
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { category: { contains: q, mode: 'insensitive' } },
        ],
      },
      select: {
        title: true,
        category: true,
      },
      take: 5,
    });

    const suggestions = [
      ...courses.map(c => ({ type: 'course', value: c.title })),
      ...Array.from(new Set(courses.map(c => c.category))).map(cat => ({ 
        type: 'category', 
        value: cat 
      })),
    ];

    res.json(suggestions.slice(0, 8));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
