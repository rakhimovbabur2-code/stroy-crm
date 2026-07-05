const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const prisma = new PrismaClient();

router.get('/', authenticate, async (req, res) => {
  try {
    const materials = await prisma.material.findMany({
      include: {
        prices: { orderBy: { validFrom: 'desc' }, take: 1 },
        _count: { select: { movements: true } }
      },
      orderBy: { name: 'asc' }
    });
    res.json(materials);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { name, unit, category, description } = req.body;
    const material = await prisma.material.create({ data: { name, unit, category, description } });
    res.status(201).json(material);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.put('/:id', authenticate, async (req, res) => {
  try {
    const { name, unit, category, description } = req.body;
    const material = await prisma.material.update({
      where: { id: req.params.id },
      data: { name, unit, category, description }
    });
    res.json(material);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/:id/prices', authenticate, async (req, res) => {
  try {
    const { price, supplierId, currency } = req.body;
    const priceRec = await prisma.materialPrice.create({
      data: { materialId: req.params.id, price: parseFloat(price), supplierId, currency: currency || 'RUB' }
    });
    res.status(201).json(priceRec);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    await prisma.material.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
