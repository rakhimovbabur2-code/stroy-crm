const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');

const prisma = new PrismaClient();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../uploads/photos');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${uuidv4()}${path.extname(file.originalname)}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

router.get('/:projectId/reports', authenticate, async (req, res) => {
  try {
    const { from, to } = req.query;
    const where = { projectId: req.params.projectId };
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to) where.date.lte = new Date(to);
    }
    const reports = await prisma.dailyReport.findMany({
      where,
      include: {
        user: { select: { id: true, name: true } },
        photos: true,
        timeEntries: { include: { user: { select: { id: true, name: true } } } }
      },
      orderBy: { date: 'desc' }
    });
    res.json(reports);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/:projectId/reports', authenticate, async (req, res) => {
  try {
    const { description, weather, date, timeEntries } = req.body;
    const report = await prisma.dailyReport.create({
      data: {
        projectId: req.params.projectId,
        userId: req.user.id,
        description,
        weather,
        date: date ? new Date(date) : new Date(),
        timeEntries: timeEntries ? {
          create: timeEntries.map(t => ({
            userId: t.userId,
            date: new Date(t.date || date),
            hoursWorked: parseFloat(t.hoursWorked) || 0,
            workType: t.workType,
            volumeDone: t.volumeDone ? parseFloat(t.volumeDone) : null,
            unit: t.unit,
            ratePerUnit: t.ratePerUnit ? parseFloat(t.ratePerUnit) : null,
            totalPay: t.totalPay ? parseFloat(t.totalPay) : null,
            notes: t.notes
          }))
        } : undefined
      },
      include: {
        user: { select: { id: true, name: true } },
        photos: true,
        timeEntries: { include: { user: { select: { id: true, name: true } } } }
      }
    });
    res.status(201).json(report);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/:projectId/reports/:reportId/photos', authenticate, upload.array('photos', 10), async (req, res) => {
  try {
    const files = req.files;
    if (!files || files.length === 0) return res.status(400).json({ error: 'No files uploaded' });
    const photos = await Promise.all(files.map(file =>
      prisma.photo.create({
        data: {
          reportId: req.params.reportId,
          url: `/uploads/photos/${file.filename}`,
          filename: file.originalname,
          description: req.body.description || null
        }
      })
    ));
    res.status(201).json(photos);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/:projectId/timesheets', authenticate, async (req, res) => {
  try {
    const { from, to, userId } = req.query;
    const where = {};
    if (userId) where.userId = userId;
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to) where.date.lte = new Date(to);
    }
    const entries = await prisma.timeEntry.findMany({
      where: { report: { projectId: req.params.projectId }, ...where },
      include: {
        user: { select: { id: true, name: true } },
        report: { select: { id: true, date: true } }
      },
      orderBy: { date: 'desc' }
    });
    res.json(entries);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
