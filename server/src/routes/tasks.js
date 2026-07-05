const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const prisma = new PrismaClient();

router.get('/:projectId/tasks', authenticate, async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { projectId: req.params.projectId },
      include: { children: true },
      orderBy: { order: 'asc' }
    });
    res.json(tasks);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/:projectId/tasks', authenticate, async (req, res) => {
  try {
    const { name, description, parentId, plannedStart, plannedEnd, order } = req.body;
    const task = await prisma.task.create({
      data: {
        projectId: req.params.projectId,
        name, description, parentId,
        plannedStart: plannedStart ? new Date(plannedStart) : null,
        plannedEnd: plannedEnd ? new Date(plannedEnd) : null,
        order: order || 0
      }
    });
    res.status(201).json(task);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.put('/:projectId/tasks/:id', authenticate, async (req, res) => {
  try {
    const { name, description, status, progress, plannedStart, plannedEnd, actualStart, actualEnd, order } = req.body;
    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: {
        name, description, status,
        progress: progress !== undefined ? parseInt(progress) : undefined,
        plannedStart: plannedStart ? new Date(plannedStart) : undefined,
        plannedEnd: plannedEnd ? new Date(plannedEnd) : undefined,
        actualStart: actualStart ? new Date(actualStart) : undefined,
        actualEnd: actualEnd ? new Date(actualEnd) : undefined,
        order: order !== undefined ? parseInt(order) : undefined
      }
    });
    res.json(task);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/:projectId/tasks/:id', authenticate, async (req, res) => {
  try {
    await prisma.task.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
