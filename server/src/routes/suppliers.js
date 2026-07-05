const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const prisma = new PrismaClient();

router.get('/', authenticate, async (req, res) => {
  try {
    const suppliers = await prisma.supplier.findMany({ orderBy: { name: 'asc' } });
    res.json(suppliers);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { name, phone, email, address, inn, notes } = req.body;
    const supplier = await prisma.supplier.create({ data: { name, phone, email, address, inn, notes } });
    res.status(201).json(supplier);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.put('/:id', authenticate, async (req, res) => {
  try {
    const { name, phone, email, address, inn, notes } = req.body;
    const supplier = await prisma.supplier.update({
      where: { id: req.params.id },
      data: { name, phone, email, address, inn, notes }
    });
    res.json(supplier);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    await prisma.supplier.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
