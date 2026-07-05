const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const prisma = new PrismaClient();

router.get('/balance', authenticate, async (req, res) => {
  try {
    const materials = await prisma.material.findMany({ include: { movements: true } });
    const balance = materials.map(m => {
      const total = m.movements.reduce((acc, mv) => {
        return mv.type === 'IN' ? acc + mv.quantity : acc - mv.quantity;
      }, 0);
      return { materialId: m.id, name: m.name, unit: m.unit, category: m.category, balance: total };
    });
    res.json(balance);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/movement', authenticate, async (req, res) => {
  try {
    const { materialId, type, quantity, projectId, notes } = req.body;
    const movement = await prisma.stockMovement.create({
      data: {
        materialId, type, projectId,
        quantity: parseFloat(quantity),
        notes
      },
      include: { material: true }
    });
    res.status(201).json(movement);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/movements', authenticate, async (req, res) => {
  try {
    const { materialId, projectId, type } = req.query;
    const where = {};
    if (materialId) where.materialId = materialId;
    if (projectId) where.projectId = projectId;
    if (type) where.type = type;
    const movements = await prisma.stockMovement.findMany({
      where,
      include: { material: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(movements);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
