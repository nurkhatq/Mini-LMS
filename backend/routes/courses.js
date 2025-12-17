const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();
const prisma = new PrismaClient();

// Get all courses
router.get('/', async (req, res) => {
  try {
    const { category, level, search, published } = req.query;
    
    const where = {};
    
    if (published !== undefined) {
      where.published = published === 'true';
    }
    
    if (category) {
      where.category = category;
    }
    
    if (level) {
      where.level = level;
    }
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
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
            tests: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get course by ID
router.get('/:id', async (req, res) => {
  try {
    const course = await prisma.course.findUnique({
      where: { id: req.params.id },
      include: {
        instructor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            bio: true,
          },
        },
        lessons: {
          orderBy: { order: 'asc' },
        },
        tests: {
          where: { published: true },
          select: {
            id: true,
            title: true,
            description: true,
            duration: true,
            passingScore: true,
            _count: {
              select: {
                questions: true,
              },
            },
          },
        },
        _count: {
          select: {
            enrollments: true,
          },
        },
      },
    });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json(course);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create course (Teacher/Admin only)
router.post('/', authMiddleware, roleMiddleware('TEACHER', 'ADMIN'), async (req, res) => {
  try {
    const { title, description, category, level, duration } = req.body;

    const course = await prisma.course.create({
      data: {
        title,
        description,
        category,
        level,
        duration: parseInt(duration),
        instructorId: req.user.id,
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
      },
    });

    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update course
router.put('/:id', authMiddleware, roleMiddleware('TEACHER', 'ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, level, duration, published } = req.body;

    // Check if user owns the course or is admin
    const existingCourse = await prisma.course.findUnique({
      where: { id },
    });

    if (!existingCourse) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (existingCourse.instructorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const course = await prisma.course.update({
      where: { id },
      data: {
        title,
        description,
        category,
        level,
        duration: duration ? parseInt(duration) : undefined,
        published,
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
      },
    });

    res.json(course);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload course thumbnail
router.post('/:id/thumbnail', authMiddleware, roleMiddleware('TEACHER', 'ADMIN'), upload.single('thumbnail'), async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const existingCourse = await prisma.course.findUnique({
      where: { id },
    });

    if (existingCourse.instructorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const thumbnailUrl = `/uploads/${req.file.filename}`;

    const course = await prisma.course.update({
      where: { id },
      data: { thumbnail: thumbnailUrl },
    });

    res.json(course);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete course
router.delete('/:id', authMiddleware, roleMiddleware('TEACHER', 'ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;

    const existingCourse = await prisma.course.findUnique({
      where: { id },
    });

    if (!existingCourse) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (existingCourse.instructorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    await prisma.course.delete({
      where: { id },
    });

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get courses by instructor
router.get('/instructor/:instructorId', async (req, res) => {
  try {
    const courses = await prisma.course.findMany({
      where: { instructorId: req.params.instructorId },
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
      orderBy: { createdAt: 'desc' },
    });

    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
