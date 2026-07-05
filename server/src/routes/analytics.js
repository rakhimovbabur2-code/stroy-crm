const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const prisma = new PrismaClient();

router.get('/dashboard', authenticate, async (req, res) => {
  try {
    const [projects, allTasks, materials] = await Promise.all([
      prisma.project.findMany({
        include: {
          tasks: true,
          cashFlows: true,
          _count: { select: { dailyReports: true } }
        }
      }),
      prisma.task.findMany(),
      prisma.material.findMany({ include: { movements: true } })
    ]);

    const byStatus = {
      ACTIVE: projects.filter(p => p.status === 'ACTIVE').length,
      PAUSED: projects.filter(p => p.status === 'PAUSED').length,
      COMPLETED: projects.filter(p => p.status === 'COMPLETED').length,
      CANCELLED: projects.filter(p => p.status === 'CANCELLED').length
    };

    const totalBudget = projects.reduce((s, p) => s + p.budget, 0);
    const totalCost = projects.reduce((s, p) => s + p.actualCost, 0);

    const taskStats = {
      total: allTasks.length,
      done: allTasks.filter(t => t.status === 'DONE').length,
      inProgress: allTasks.filter(t => t.status === 'IN_PROGRESS').length,
      todo: allTasks.filter(t => t.status === 'TODO').length,
      blocked: allTasks.filter(t => t.status === 'BLOCKED').length
    };

    const stockAlerts = materials
      .map(m => {
        const balance = m.movements.reduce((acc, mv) => mv.type === 'IN' ? acc + mv.quantity : acc - mv.quantity, 0);
        return { id: m.id, name: m.name, unit: m.unit, balance };
      })
      .filter(m => m.balance < 10);

    const projectsSummary = projects.map(p => {
      const tasksDone = p.tasks.filter(t => t.status === 'DONE').length;
      const tasksTotal = p.tasks.length;
      const progress = tasksTotal > 0 ? Math.round((tasksDone / tasksTotal) * 100) : 0;
      const income = p.cashFlows.filter(c => c.type === 'INCOME').reduce((s, c) => s + c.amount, 0);
      const expense = p.cashFlows.filter(c => c.type === 'EXPENSE').reduce((s, c) => s + c.amount, 0);
      return {
        id: p.id, name: p.name, status: p.status, progress,
        budget: p.budget, actualCost: p.actualCost,
        income, expense, balance: income - expense,
        reportsCount: p._count.dailyReports
      };
    });

    res.json({ byStatus, totalBudget, totalCost, taskStats, stockAlerts, projectsSummary });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/cashflow/:projectId', authenticate, async (req, res) => {
  try {
    const flows = await prisma.cashFlow.findMany({
      where: { projectId: req.params.projectId },
      orderBy: { date: 'asc' }
    });

    let running = 0;
    const withRunning = flows.map(f => {
      running += f.type === 'INCOME' ? f.amount : -f.amount;
      return { ...f, running };
    });

    const income = flows.filter(f => f.type === 'INCOME').reduce((s, f) => s + f.amount, 0);
    const expense = flows.filter(f => f.type === 'EXPENSE').reduce((s, f) => s + f.amount, 0);

    res.json({ flows: withRunning, income, expense, balance: income - expense });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/cashflow/:projectId', authenticate, async (req, res) => {
  try {
    const { type, amount, description, date } = req.body;
    const flow = await prisma.cashFlow.create({
      data: {
        projectId: req.params.projectId,
        type, description,
        amount: parseFloat(amount),
        date: date ? new Date(date) : new Date()
      }
    });
    res.status(201).json(flow);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
