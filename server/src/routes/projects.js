const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const prisma = new PrismaClient();

router.get('/', authenticate, async (req, res) => {
  try {
    const { status } = req.query;
    const where = status ? { status } : {};
    const projects = await prisma.project.findMany({
      where,
      include: {
        manager: { select: { id: true, name: true } },
        foreman: { select: { id: true, name: true } },
        _count: { select: { tasks: true, documents: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(projects);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id },
      include: {
        manager: { select: { id: true, name: true, email: true } },
        foreman: { select: { id: true, name: true, email: true } },
        tasks: { include: { children: true }, where: { parentId: null }, orderBy: { order: 'asc' } },
        documents: { orderBy: { createdAt: 'desc' }, take: 5 },
        _count: { select: { tasks: true, dailyReports: true, documents: true, purchases: true } }
      }
    });
    if (!project) return res.status(404).json({ error: 'Not found' });
    res.json(project);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { name, address, clientName, clientPhone, clientEmail, startDate, endDate, budget, managerId, foremanId, description } = req.body;
    const project = await prisma.project.create({
      data: {
        name, address, clientName, clientPhone, clientEmail,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        budget: parseFloat(budget) || 0,
        managerId, foremanId, description
      },
      include: {
        manager: { select: { id: true, name: true } },
        foreman: { select: { id: true, name: true } }
      }
    });
    res.status(201).json(project);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.put('/:id', authenticate, async (req, res) => {
  try {
    const { name, address, clientName, clientPhone, clientEmail, status, startDate, endDate, budget, actualCost, managerId, foremanId, description } = req.body;
    const project = await prisma.project.update({
      where: { id: req.params.id },
      data: {
        name, address, clientName, clientPhone, clientEmail, status, description,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        budget: budget !== undefined ? parseFloat(budget) : undefined,
        actualCost: actualCost !== undefined ? parseFloat(actualCost) : undefined,
        managerId, foremanId
      },
      include: {
        manager: { select: { id: true, name: true } },
        foreman: { select: { id: true, name: true } }
      }
    });
    res.json(project);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    await prisma.project.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
