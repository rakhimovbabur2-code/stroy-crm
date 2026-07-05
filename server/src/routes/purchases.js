const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const prisma = new PrismaClient();

router.get('/:projectId/purchases', authenticate, async (req, res) => {
  try {
    const purchases = await prisma.purchase.findMany({
      where: { projectId: req.params.projectId },
      include: {
        supplier: true,
        items: { include: { material: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(purchases);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/:projectId/purchases', authenticate, async (req, res) => {
  try {
    const { supplierId, notes, items } = req.body;
    const totalAmount = items.reduce((sum, i) => sum + parseFloat(i.unitPrice) * parseFloat(i.quantity), 0);
    const purchase = await prisma.purchase.create({
      data: {
        projectId: req.params.projectId,
        supplierId,
        notes,
        totalAmount,
        items: {
          create: items.map(i => ({
            materialId: i.materialId,
            quantity: parseFloat(i.quantity),
            unitPrice: parseFloat(i.unitPrice),
            total: parseFloat(i.quantity) * parseFloat(i.unitPrice)
          }))
        }
      },
      include: {
        supplier: true,
        items: { include: { material: true } }
      }
    });
    res.status(201).json(purchase);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.put('/:projectId/purchases/:id', authenticate, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const purchase = await prisma.purchase.update({
      where: { id: req.params.id },
      data: { status, notes },
      include: { supplier: true, items: { include: { material: true } } }
    });
    if (status === 'DELIVERED') {
      const items = await prisma.purchaseItem.findMany({ where: { purchaseId: req.params.id } });
      await Promise.all(items.map(item =>
        prisma.stockMovement.create({
          data: {
            materialId: item.materialId,
            type: 'IN',
            quantity: item.quantity,
            projectId: req.params.projectId,
            notes: `Поставка по заявке #${req.params.id.slice(0, 8)}`
          }
        })
      ));
    }
    res.json(purchase);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
