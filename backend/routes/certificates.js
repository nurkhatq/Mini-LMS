const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const prisma = new PrismaClient();

// Get user's certificates
router.get('/my-certificates', authMiddleware, async (req, res) => {
  try {
    const certificates = await prisma.certificate.findMany({
      where: { userId: req.user.id },
      orderBy: { issuedAt: 'desc' },
    });

    res.json(certificates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get certificate by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const certificate = await prisma.certificate.findUnique({
      where: { id: req.params.id },
    });

    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    // Check access
    if (certificate.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(certificate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate certificate PDF
router.get('/:id/pdf', authMiddleware, async (req, res) => {
  try {
    const certificate = await prisma.certificate.findUnique({
      where: { id: req.params.id },
    });

    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    if (certificate.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Create PDF
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape' });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="certificate-${certificate.id}.pdf"`);
    
    doc.pipe(res);

    // Certificate design
    doc.rect(50, 50, 742, 495).stroke();
    doc.rect(55, 55, 732, 485).stroke();

    // Title
    doc.fontSize(40)
       .font('Helvetica-Bold')
       .text('Certificate of Completion', 0, 100, { align: 'center' });

    // Subtitle
    doc.fontSize(16)
       .font('Helvetica')
       .text('This is to certify that', 0, 180, { align: 'center' });

    // Student name
    doc.fontSize(32)
       .font('Helvetica-Bold')
       .text(certificate.userName, 0, 220, { align: 'center' });

    // Course completion text
    doc.fontSize(16)
       .font('Helvetica')
       .text('has successfully completed the course', 0, 280, { align: 'center' });

    // Course name
    doc.fontSize(28)
       .font('Helvetica-Bold')
       .text(certificate.courseName, 0, 320, { align: 'center' });

    // Score
    doc.fontSize(16)
       .font('Helvetica')
       .text(`with a score of ${certificate.score}%`, 0, 380, { align: 'center' });

    // Date
    doc.fontSize(14)
       .font('Helvetica')
       .text(`Issued on ${new Date(certificate.issuedAt).toLocaleDateString()}`, 0, 430, { align: 'center' });

    // Certificate ID
    doc.fontSize(10)
       .font('Helvetica')
       .text(`Certificate ID: ${certificate.id}`, 0, 480, { align: 'center' });

    doc.end();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all certificates (Admin only)
router.get('/', authMiddleware, roleMiddleware('ADMIN'), async (req, res) => {
  try {
    const certificates = await prisma.certificate.findMany({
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
      orderBy: { issuedAt: 'desc' },
    });

    res.json(certificates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify certificate
router.get('/verify/:id', async (req, res) => {
  try {
    const certificate = await prisma.certificate.findUnique({
      where: { id: req.params.id },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found', valid: false });
    }

    res.json({
      valid: true,
      userName: `${certificate.user.firstName} ${certificate.user.lastName}`,
      courseName: certificate.courseName,
      score: certificate.score,
      issuedAt: certificate.issuedAt,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
