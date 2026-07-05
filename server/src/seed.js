require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const adminPass = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@crm.ru' },
    update: {},
    create: { name: 'Администратор', email: 'admin@crm.ru', password: adminPass, role: 'ADMIN', phone: '+7 900 000-00-01' }
  });

  const mgrPass = await bcrypt.hash('manager123', 10);
  const manager = await prisma.user.upsert({
    where: { email: 'manager@crm.ru' },
    update: {},
    create: { name: 'Иванов Сергей', email: 'manager@crm.ru', password: mgrPass, role: 'MANAGER', phone: '+7 900 000-00-02' }
  });

  const frmPass = await bcrypt.hash('foreman123', 10);
  const foreman = await prisma.user.upsert({
    where: { email: 'foreman@crm.ru' },
    update: {},
    create: { name: 'Петров Алексей', email: 'foreman@crm.ru', password: frmPass, role: 'FOREMAN', phone: '+7 900 000-00-03' }
  });

  const supplier = await prisma.supplier.create({
    data: {
      name: 'СтройМаркет ООО',
      phone: '+7 495 000-00-10',
      email: 'sales@stroymarket.ru',
      inn: '7700000001'
    }
  });

  const cement = await prisma.material.create({ data: { name: 'Цемент М400', unit: 'мешок', category: 'Вяжущие' } });
  const brick = await prisma.material.create({ data: { name: 'Кирпич рядовой', unit: 'шт', category: 'Кладочные' } });
  const sand = await prisma.material.create({ data: { name: 'Песок строительный', unit: 'м³', category: 'Сыпучие' } });
  const rebar = await prisma.material.create({ data: { name: 'Арматура Ø12', unit: 'пог.м', category: 'Металл' } });

  await prisma.materialPrice.createMany({
    data: [
      { materialId: cement.id, supplierId: supplier.id, price: 420 },
      { materialId: brick.id, supplierId: supplier.id, price: 28 },
      { materialId: sand.id, supplierId: supplier.id, price: 1800 },
      { materialId: rebar.id, supplierId: supplier.id, price: 85 }
    ]
  });

  const project = await prisma.project.create({
    data: {
      name: 'ЖК «Солнечный» — корпус 3',
      address: 'г. Москва, ул. Строителей, 15',
      clientName: 'ООО «Девелопмент Групп»',
      clientPhone: '+7 495 100-00-01',
      clientEmail: 'info@devgroup.ru',
      status: 'ACTIVE',
      startDate: new Date('2024-03-01'),
      endDate: new Date('2025-06-30'),
      budget: 45000000,
      managerId: manager.id,
      foremanId: foreman.id,
      description: 'Строительство жилого корпуса на 120 квартир'
    }
  });

  const tasks = [
    { name: 'Нулевой цикл', order: 0, plannedStart: '2024-03-01', plannedEnd: '2024-05-31' },
    { name: 'Монолитный каркас', order: 1, plannedStart: '2024-06-01', plannedEnd: '2024-10-31' },
    { name: 'Кирпичная кладка', order: 2, plannedStart: '2024-09-01', plannedEnd: '2024-12-31' },
    { name: 'Кровля', order: 3, plannedStart: '2024-11-01', plannedEnd: '2025-01-31' },
    { name: 'Инженерные коммуникации', order: 4, plannedStart: '2025-01-01', plannedEnd: '2025-04-30' },
    { name: 'Отделочные работы', order: 5, plannedStart: '2025-03-01', plannedEnd: '2025-06-30' }
  ];

  for (const t of tasks) {
    await prisma.task.create({
      data: {
        projectId: project.id,
        name: t.name,
        order: t.order,
        status: t.order === 0 ? 'DONE' : t.order === 1 ? 'IN_PROGRESS' : 'TODO',
        progress: t.order === 0 ? 100 : t.order === 1 ? 45 : 0,
        plannedStart: new Date(t.plannedStart),
        plannedEnd: new Date(t.plannedEnd)
      }
    });
  }

  await prisma.stockMovement.createMany({
    data: [
      { materialId: cement.id, type: 'IN', quantity: 500, projectId: project.id, notes: 'Начальная поставка' },
      { materialId: cement.id, type: 'OUT', quantity: 180, projectId: project.id, notes: 'Фундаментные работы' },
      { materialId: brick.id, type: 'IN', quantity: 20000, projectId: project.id },
      { materialId: brick.id, type: 'OUT', quantity: 8500, projectId: project.id },
      { materialId: sand.id, type: 'IN', quantity: 50, projectId: project.id },
      { materialId: sand.id, type: 'OUT', quantity: 35, projectId: project.id },
      { materialId: rebar.id, type: 'IN', quantity: 3000, projectId: project.id },
      { materialId: rebar.id, type: 'OUT', quantity: 2800, projectId: project.id }
    ]
  });

  await prisma.cashFlow.createMany({
    data: [
      { projectId: project.id, type: 'INCOME', amount: 15000000, description: 'Аванс по договору', date: new Date('2024-03-05') },
      { projectId: project.id, type: 'EXPENSE', amount: 3200000, description: 'Закупка материалов', date: new Date('2024-03-10') },
      { projectId: project.id, type: 'EXPENSE', amount: 1800000, description: 'ФОТ март', date: new Date('2024-03-31') },
      { projectId: project.id, type: 'INCOME', amount: 10000000, description: 'Промежуточный платёж', date: new Date('2024-06-01') },
      { projectId: project.id, type: 'EXPENSE', amount: 4500000, description: 'Арматура и опалубка', date: new Date('2024-06-15') },
      { projectId: project.id, type: 'EXPENSE', amount: 2100000, description: 'ФОТ июнь', date: new Date('2024-06-30') }
    ]
  });

  console.log('Seed complete!');
  console.log('Admin: admin@crm.ru / admin123');
  console.log('Manager: manager@crm.ru / manager123');
  console.log('Foreman: foreman@crm.ru / foreman123');
}

main().catch(console.error).finally(() => prisma.$disconnect());
