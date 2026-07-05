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
    const dir = path.join(__dirname, '../../uploads/documents');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${uuidv4()}${path.extname(file.originalname)}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

router.get('/:projectId/documents', authenticate, async (req, res) => {
  try {
    const { category } = req.query;
    const where = { projectId: req.params.projectId };
    if (category) where.category = category;
    const docs = await prisma.document.findMany({
      where,
      include: { uploader: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(docs);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/:projectId/documents', authenticate, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file' });
    const { name, category, parentDocId } = req.body;
    let version = 1;
    if (parentDocId) {
      const parent = await prisma.document.findUnique({ where: { id: parentDocId } });
      if (parent) version = parent.version + 1;
    }
    const doc = await prisma.document.create({
      data: {
        projectId: req.params.projectId,
        uploadedBy: req.user.id,
        name: name || req.file.originalname,
        filename: req.file.originalname,
        url: `/uploads/documents/${req.file.filename}`,
        category,
        version,
        parentDocId
      },
      include: { uploader: { select: { id: true, name: true } } }
    });
    res.status(201).json(doc);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/:projectId/documents/:id', authenticate, async (req, res) => {
  try {
    const doc = await prisma.document.findUnique({ where: { id: req.params.id } });
    if (!doc) return res.status(404).json({ error: 'Not found' });
    const filePath = path.join(__dirname, '../../uploads/documents', path.basename(doc.url));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await prisma.document.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
