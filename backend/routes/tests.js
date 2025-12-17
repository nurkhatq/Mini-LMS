const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get all tests for a course
router.get('/course/:courseId', authMiddleware, async (req, res) => {
  try {
    const where = { courseId: req.params.courseId };
    
    // Only show published tests to students
    if (req.user.role === 'STUDENT') {
      where.published = true;
    }

    const tests = await prisma.test.findMany({
      where,
      include: {
        _count: {
          select: {
            questions: true,
            attempts: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(tests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get test by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const test = await prisma.test.findUnique({
      where: { id: req.params.id },
      include: {
        course: {
          select: {
            id: true,
            title: true,
          },
        },
        questions: {
          orderBy: { order: 'asc' },
          select: {
            id: true,
            question: true,
            options: true,
            points: true,
            order: true,
            // Don't include correct answer for students
            correctAnswer: req.user.role !== 'STUDENT',
          },
        },
        _count: {
          select: {
            attempts: true,
          },
        },
      },
    });

    if (!test) {
      return res.status(404).json({ error: 'Test not found' });
    }

    // Check if student has access
    if (req.user.role === 'STUDENT' && !test.published) {
      return res.status(403).json({ error: 'Test not available' });
    }

    res.json(test);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create test (Teacher/Admin only)
router.post('/', authMiddleware, roleMiddleware('TEACHER', 'ADMIN'), async (req, res) => {
  try {
    const { courseId, title, description, duration, passingScore, questions } = req.body;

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

    const test = await prisma.test.create({
      data: {
        courseId,
        title,
        description,
        duration: parseInt(duration),
        passingScore: parseInt(passingScore),
        createdBy: req.user.id,
        questions: {
          create: questions.map((q, index) => ({
            question: q.question,
            options: q.options,
            correctAnswer: q.correctAnswer,
            points: q.points || 1,
            order: index + 1,
          })),
        },
      },
      include: {
        questions: true,
      },
    });

    res.status(201).json(test);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update test
router.put('/:id', authMiddleware, roleMiddleware('TEACHER', 'ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, duration, passingScore, published } = req.body;

    const existingTest = await prisma.test.findUnique({
      where: { id },
      include: { course: true },
    });

    if (!existingTest) {
      return res.status(404).json({ error: 'Test not found' });
    }

    if (existingTest.course.instructorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const test = await prisma.test.update({
      where: { id },
      data: {
        title,
        description,
        duration: duration ? parseInt(duration) : undefined,
        passingScore: passingScore ? parseInt(passingScore) : undefined,
        published,
      },
    });

    res.json(test);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete test
router.delete('/:id', authMiddleware, roleMiddleware('TEACHER', 'ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;

    const existingTest = await prisma.test.findUnique({
      where: { id },
      include: { course: true },
    });

    if (!existingTest) {
      return res.status(404).json({ error: 'Test not found' });
    }

    if (existingTest.course.instructorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    await prisma.test.delete({
      where: { id },
    });

    res.json({ message: 'Test deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Submit test attempt
router.post('/:id/submit', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { answers } = req.body; // Array of { questionId, selectedAnswer }

    const test = await prisma.test.findUnique({
      where: { id },
      include: {
        questions: true,
        course: true,
      },
    });

    if (!test) {
      return res.status(404).json({ error: 'Test not found' });
    }

    // Calculate score
    let totalPoints = 0;
    let earnedPoints = 0;
    const answerRecords = [];

    for (const question of test.questions) {
      totalPoints += question.points;
      const userAnswer = answers.find(a => a.questionId === question.id);
      
      if (userAnswer) {
        const isCorrect = userAnswer.selectedAnswer === question.correctAnswer;
        if (isCorrect) {
          earnedPoints += question.points;
        }
        
        answerRecords.push({
          questionId: question.id,
          selectedAnswer: userAnswer.selectedAnswer,
          isCorrect,
        });
      }
    }

    const score = Math.round((earnedPoints / totalPoints) * 100);
    const passed = score >= test.passingScore;

    // Create test attempt
    const attempt = await prisma.testAttempt.create({
      data: {
        userId: req.user.id,
        testId: id,
        score,
        passed,
        completedAt: new Date(),
        answers: {
          create: answerRecords,
        },
      },
      include: {
        answers: {
          include: {
            question: true,
          },
        },
      },
    });

    // If passed, create certificate
    if (passed) {
      await prisma.certificate.create({
        data: {
          userId: req.user.id,
          attemptId: attempt.id,
          courseId: test.courseId,
          courseName: test.course.title,
          userName: `${req.user.firstName} ${req.user.lastName}`,
          score,
        },
      });

      // Create notification
      await prisma.notification.create({
        data: {
          userId: req.user.id,
          title: 'Certificate Earned!',
          message: `Congratulations! You've earned a certificate for completing ${test.course.title}`,
          type: 'SUCCESS',
        },
      });
    }

    res.json(attempt);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's test attempts
router.get('/:id/attempts', authMiddleware, async (req, res) => {
  try {
    const attempts = await prisma.testAttempt.findMany({
      where: {
        testId: req.params.id,
        userId: req.user.id,
      },
      orderBy: { startedAt: 'desc' },
    });

    res.json(attempts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all attempts for a test (Teacher/Admin only)
router.get('/:id/all-attempts', authMiddleware, roleMiddleware('TEACHER', 'ADMIN'), async (req, res) => {
  try {
    const test = await prisma.test.findUnique({
      where: { id: req.params.id },
      include: { course: true },
    });

    if (test.course.instructorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const attempts = await prisma.testAttempt.findMany({
      where: { testId: req.params.id },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: { startedAt: 'desc' },
    });

    res.json(attempts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
