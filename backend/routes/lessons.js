const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get all lessons for a course
router.get('/course/:courseId', async (req, res) => {
  try {
    const lessons = await prisma.lesson.findMany({
      where: { courseId: req.params.courseId },
      orderBy: { order: 'asc' },
    });

    res.json(lessons);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get lesson by ID
router.get('/:id', async (req, res) => {
  try {
    const lesson = await prisma.lesson.findUnique({
      where: { id: req.params.id },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            instructorId: true,
          },
        },
      },
    });

    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    res.json(lesson);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create lesson (Teacher/Admin only)
router.post('/', authMiddleware, roleMiddleware('TEACHER', 'ADMIN'), async (req, res) => {
  try {
    const { courseId, title, content, videoUrl, order, duration } = req.body;

    // Check if user owns the course
    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (course.instructorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const lesson = await prisma.lesson.create({
      data: {
        courseId,
        title,
        content,
        videoUrl,
        order: parseInt(order),
        duration: parseInt(duration),
      },
    });

    res.status(201).json(lesson);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update lesson
router.put('/:id', authMiddleware, roleMiddleware('TEACHER', 'ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, videoUrl, order, duration } = req.body;

    const existingLesson = await prisma.lesson.findUnique({
      where: { id },
      include: { course: true },
    });

    if (!existingLesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    if (existingLesson.course.instructorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const lesson = await prisma.lesson.update({
      where: { id },
      data: {
        title,
        content,
        videoUrl,
        order: order ? parseInt(order) : undefined,
        duration: duration ? parseInt(duration) : undefined,
      },
    });

    res.json(lesson);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete lesson
router.delete('/:id', authMiddleware, roleMiddleware('TEACHER', 'ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;

    const existingLesson = await prisma.lesson.findUnique({
      where: { id },
      include: { course: true },
    });

    if (!existingLesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    if (existingLesson.course.instructorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    await prisma.lesson.delete({
      where: { id },
    });

    res.json({ message: 'Lesson deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark lesson as completed
router.post('/:id/complete', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const lesson = await prisma.lesson.findUnique({
      where: { id },
    });

    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    const progress = await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId: req.user.id,
          lessonId: id,
        },
      },
      update: {
        completed: true,
        completedAt: new Date(),
      },
      create: {
        userId: req.user.id,
        lessonId: id,
        completed: true,
        completedAt: new Date(),
      },
    });

    // Update course enrollment progress
    const courseLessons = await prisma.lesson.findMany({
      where: { courseId: lesson.courseId },
    });

    const completedLessons = await prisma.lessonProgress.count({
      where: {
        userId: req.user.id,
        lessonId: { in: courseLessons.map(l => l.id) },
        completed: true,
      },
    });

    const progressPercentage = Math.round((completedLessons / courseLessons.length) * 100);

    await prisma.enrollment.updateMany({
      where: {
        userId: req.user.id,
        courseId: lesson.courseId,
      },
      data: {
        progress: progressPercentage,
        completedAt: progressPercentage === 100 ? new Date() : null,
      },
    });

    // Generate certificate if course is completed
    if (progressPercentage === 100) {
      const existingCertificate = await prisma.certificate.findFirst({
        where: {
          userId: req.user.id,
          courseId: lesson.courseId,
        },
      });

      if (!existingCertificate) {
        await prisma.certificate.create({
          data: {
            userId: req.user.id,
            courseId: lesson.courseId,
            issuedAt: new Date(),
          },
        });
      }
    }

    res.json(progress);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get lesson progress for user
router.get('/:id/progress', authMiddleware, async (req, res) => {
  try {
    const progress = await prisma.lessonProgress.findUnique({
      where: {
        userId_lessonId: {
          userId: req.user.id,
          lessonId: req.params.id,
        },
      },
    });

    res.json(progress || { completed: false });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
