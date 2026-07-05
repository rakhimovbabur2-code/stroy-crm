export const MOCK_USERS = [
  { id: 'u1', name: 'Администратор', email: 'admin@crm.ru', role: 'ADMIN', phone: '+7 900 000-00-01' },
  { id: 'u2', name: 'Иванов Сергей', email: 'manager@crm.ru', role: 'MANAGER', phone: '+7 900 000-00-02' },
  { id: 'u3', name: 'Петров Алексей', email: 'foreman@crm.ru', role: 'FOREMAN', phone: '+7 900 000-00-03' },
  { id: 'u4', name: 'Сидоров Дмитрий', email: 'worker1@crm.ru', role: 'WORKER', phone: '+7 900 000-00-04' },
  { id: 'u5', name: 'Козлов Николай', email: 'worker2@crm.ru', role: 'WORKER', phone: '+7 900 000-00-05' },
]

export const MOCK_CREDENTIALS = {
  'admin@crm.ru': 'admin123',
  'manager@crm.ru': 'manager123',
  'foreman@crm.ru': 'foreman123',
}

export const MOCK_PROJECTS = [
  {
    id: 'p1',
    name: 'ЖК «Солнечный» — корпус 3',
    address: 'г. Москва, ул. Строителей, 15',
    clientName: 'ООО «Девелопмент Групп»',
    clientPhone: '+7 495 100-00-01',
    clientEmail: 'info@devgroup.ru',
    status: 'ACTIVE',
    startDate: '2024-03-01',
    endDate: '2025-06-30',
    budget: 45000000,
    actualCost: 18500000,
    description: 'Строительство жилого корпуса на 120 квартир',
    manager: { id: 'u2', name: 'Иванов Сергей' },
    foreman: { id: 'u3', name: 'Петров Алексей' },
    managerId: 'u2',
    foremanId: 'u3',
    _count: { tasks: 6, documents: 4 },
    tasks: [
      { id: 't1', projectId: 'p1', parentId: null, name: 'Нулевой цикл', status: 'DONE', progress: 100, order: 0, plannedStart: '2024-03-01', plannedEnd: '2024-05-31', children: [] },
      { id: 't2', projectId: 'p1', parentId: null, name: 'Монолитный каркас', status: 'IN_PROGRESS', progress: 45, order: 1, plannedStart: '2024-06-01', plannedEnd: '2024-10-31', children: [] },
      { id: 't3', projectId: 'p1', parentId: null, name: 'Кирпичная кладка', status: 'TODO', progress: 0, order: 2, plannedStart: '2024-09-01', plannedEnd: '2024-12-31', children: [] },
      { id: 't4', projectId: 'p1', parentId: null, name: 'Кровля', status: 'TODO', progress: 0, order: 3, plannedStart: '2024-11-01', plannedEnd: '2025-01-31', children: [] },
      { id: 't5', projectId: 'p1', parentId: null, name: 'Инженерные коммуникации', status: 'TODO', progress: 0, order: 4, plannedStart: '2025-01-01', plannedEnd: '2025-04-30', children: [] },
      { id: 't6', projectId: 'p1', parentId: null, name: 'Отделочные работы', status: 'TODO', progress: 0, order: 5, plannedStart: '2025-03-01', plannedEnd: '2025-06-30', children: [] },
    ],
    documents: [],
  },
  {
    id: 'p2',
    name: 'Бизнес-центр «Горизонт»',
    address: 'г. Москва, Проспект Мира, 88',
    clientName: 'АО «ПромИнвест»',
    clientPhone: '+7 495 200-00-02',
    clientEmail: 'build@prominvest.ru',
    status: 'ACTIVE',
    startDate: '2024-01-15',
    endDate: '2025-12-31',
    budget: 120000000,
    actualCost: 43000000,
    description: 'Офисный комплекс класса A, 15 этажей',
    manager: { id: 'u2', name: 'Иванов Сергей' },
    foreman: { id: 'u3', name: 'Петров Алексей' },
    managerId: 'u2',
    foremanId: 'u3',
    _count: { tasks: 8, documents: 7 },
    tasks: [
      { id: 't7', projectId: 'p2', parentId: null, name: 'Подготовительные работы', status: 'DONE', progress: 100, order: 0, plannedStart: '2024-01-15', plannedEnd: '2024-02-28', children: [] },
      { id: 't8', projectId: 'p2', parentId: null, name: 'Фундамент', status: 'DONE', progress: 100, order: 1, plannedStart: '2024-03-01', plannedEnd: '2024-05-31', children: [] },
      { id: 't9', projectId: 'p2', parentId: null, name: 'Монолитный каркас', status: 'IN_PROGRESS', progress: 60, order: 2, plannedStart: '2024-06-01', plannedEnd: '2024-12-31', children: [] },
      { id: 't10', projectId: 'p2', parentId: null, name: 'Фасадные работы', status: 'TODO', progress: 0, order: 3, plannedStart: '2025-01-01', plannedEnd: '2025-06-30', children: [] },
    ],
    documents: [],
  },
  {
    id: 'p3',
    name: 'Коттеджный посёлок «Лесная опушка»',
    address: 'Московская обл., Красногорск, ул. Берёзовая',
    clientName: 'ИП Смирнов А.В.',
    clientPhone: '+7 916 300-00-03',
    clientEmail: 'smirnov@mail.ru',
    status: 'COMPLETED',
    startDate: '2023-05-01',
    endDate: '2024-04-30',
    budget: 28000000,
    actualCost: 26800000,
    description: '12 коттеджей, инфраструктура',
    manager: { id: 'u1', name: 'Администратор' },
    foreman: { id: 'u3', name: 'Петров Алексей' },
    managerId: 'u1',
    foremanId: 'u3',
    _count: { tasks: 5, documents: 12 },
    tasks: [
      { id: 't11', projectId: 'p3', parentId: null, name: 'Фундаменты', status: 'DONE', progress: 100, order: 0, plannedStart: '2023-05-01', plannedEnd: '2023-07-31', children: [] },
      { id: 't12', projectId: 'p3', parentId: null, name: 'Коробка', status: 'DONE', progress: 100, order: 1, plannedStart: '2023-08-01', plannedEnd: '2023-12-31', children: [] },
      { id: 't13', projectId: 'p3', parentId: null, name: 'Отделка', status: 'DONE', progress: 100, order: 2, plannedStart: '2024-01-01', plannedEnd: '2024-03-31', children: [] },
    ],
    documents: [],
  },
  {
    id: 'p4',
    name: 'Склад «Логистик-Юг»',
    address: 'г. Краснодар, ул. Промышленная, 5',
    clientName: 'ООО «Логистик»',
    clientPhone: '+7 861 400-00-04',
    status: 'PAUSED',
    startDate: '2024-04-01',
    endDate: '2024-10-31',
    budget: 18000000,
    actualCost: 5200000,
    description: 'Складской комплекс 5000 м²',
    manager: { id: 'u2', name: 'Иванов Сергей' },
    foreman: null,
    managerId: 'u2',
    foremanId: null,
    _count: { tasks: 4, documents: 2 },
    tasks: [
      { id: 't14', projectId: 'p4', parentId: null, name: 'Фундамент', status: 'DONE', progress: 100, order: 0, plannedStart: '2024-04-01', plannedEnd: '2024-05-31', children: [] },
      { id: 't15', projectId: 'p4', parentId: null, name: 'Металлоконструкции', status: 'IN_PROGRESS', progress: 30, order: 1, plannedStart: '2024-06-01', plannedEnd: '2024-08-31', children: [] },
    ],
    documents: [],
  },
]

export const MOCK_MATERIALS = [
  { id: 'm1', name: 'Цемент М400', unit: 'мешок', category: 'Вяжущие', prices: [{ price: 420 }] },
  { id: 'm2', name: 'Кирпич рядовой', unit: 'шт', category: 'Кладочные', prices: [{ price: 28 }] },
  { id: 'm3', name: 'Песок строительный', unit: 'м³', category: 'Сыпучие', prices: [{ price: 1800 }] },
  { id: 'm4', name: 'Арматура Ø12', unit: 'пог.м', category: 'Металл', prices: [{ price: 85 }] },
  { id: 'm5', name: 'Фанера 18мм', unit: 'лист', category: 'Пиломатериалы', prices: [{ price: 1650 }] },
  { id: 'm6', name: 'Бетон B25', unit: 'м³', category: 'Вяжущие', prices: [{ price: 6200 }] },
]

export const MOCK_BALANCE = [
  { materialId: 'm1', name: 'Цемент М400', unit: 'мешок', category: 'Вяжущие', balance: 320 },
  { materialId: 'm2', name: 'Кирпич рядовой', unit: 'шт', category: 'Кладочные', balance: 11500 },
  { materialId: 'm3', name: 'Песок строительный', unit: 'м³', category: 'Сыпучие', balance: 15 },
  { materialId: 'm4', name: 'Арматура Ø12', unit: 'пог.м', category: 'Металл', balance: 200 },
  { materialId: 'm5', name: 'Фанера 18мм', unit: 'лист', category: 'Пиломатериалы', balance: 8 },
  { materialId: 'm6', name: 'Бетон B25', unit: 'м³', category: 'Вяжущие', balance: 45 },
]

export const MOCK_SUPPLIERS = [
  { id: 's1', name: 'СтройМаркет ООО', phone: '+7 495 000-00-10', email: 'sales@stroymarket.ru', inn: '7700000001', address: 'г. Москва, ул. Склад, 1' },
  { id: 's2', name: 'БетонСнаб', phone: '+7 495 000-00-20', email: 'info@betonsnab.ru', inn: '7700000002', address: 'г. Москва, Промзона, 5' },
  { id: 's3', name: 'МеталлТорг', phone: '+7 495 000-00-30', email: 'sales@metallorg.ru', inn: '7700000003' },
]

export const MOCK_MOVEMENTS = [
  { id: 'mv1', materialId: 'm1', material: { name: 'Цемент М400', unit: 'мешок' }, type: 'IN', quantity: 500, notes: 'Начальная поставка', createdAt: '2024-03-10T10:00:00Z' },
  { id: 'mv2', materialId: 'm1', material: { name: 'Цемент М400', unit: 'мешок' }, type: 'OUT', quantity: 180, notes: 'Фундаментные работы', createdAt: '2024-04-15T12:00:00Z' },
  { id: 'mv3', materialId: 'm2', material: { name: 'Кирпич рядовой', unit: 'шт' }, type: 'IN', quantity: 20000, notes: 'Поставка', createdAt: '2024-05-01T09:00:00Z' },
  { id: 'mv4', materialId: 'm2', material: { name: 'Кирпич рядовой', unit: 'шт' }, type: 'OUT', quantity: 8500, notes: 'Кладочные работы', createdAt: '2024-06-20T14:00:00Z' },
  { id: 'mv5', materialId: 'm3', material: { name: 'Песок строительный', unit: 'м³' }, type: 'IN', quantity: 50, notes: null, createdAt: '2024-03-12T11:00:00Z' },
  { id: 'mv6', materialId: 'm3', material: { name: 'Песок строительный', unit: 'м³' }, type: 'OUT', quantity: 35, notes: null, createdAt: '2024-04-20T10:00:00Z' },
]

export const MOCK_REPORTS = {
  p1: [
    { id: 'r1', projectId: 'p1', date: '2024-06-15T00:00:00Z', description: 'Продолжение монолитных работ. Залито 2 перекрытия на 3-4 этажах.', weather: 'Ясно, +22°C', user: { id: 'u3', name: 'Петров Алексей' }, photos: [], timeEntries: [{ id: 'te1', user: { name: 'Сидоров Дмитрий' }, hoursWorked: 8, workType: 'Монолитные работы', totalPay: 4800 }] },
    { id: 'r2', projectId: 'p1', date: '2024-06-14T00:00:00Z', description: 'Армирование перекрытий 3 этажа.', weather: 'Переменная облачность', user: { id: 'u3', name: 'Петров Алексей' }, photos: [], timeEntries: [] },
  ],
  p2: [],
  p3: [],
  p4: [],
}

export const MOCK_PURCHASES = {
  p1: [
    { id: 'pu1', projectId: 'p1', supplier: { name: 'СтройМаркет ООО' }, status: 'DELIVERED', totalAmount: 3200000, items: [{ id: 'pi1', material: { name: 'Цемент М400' }, quantity: 500, unitPrice: 420, total: 210000 }], createdAt: '2024-03-10T00:00:00Z', notes: null },
    { id: 'pu2', projectId: 'p1', supplier: { name: 'МеталлТорг' }, status: 'APPROVED', totalAmount: 255000, items: [{ id: 'pi2', material: { name: 'Арматура Ø12' }, quantity: 3000, unitPrice: 85, total: 255000 }], createdAt: '2024-06-01T00:00:00Z', notes: 'Срочная заявка' },
  ],
  p2: [], p3: [], p4: [],
}

export const MOCK_DOCUMENTS = {
  p1: [
    { id: 'd1', projectId: 'p1', name: 'Генеральный план корпуса 3.pdf', filename: 'genplan.pdf', url: '#', category: 'drawing', version: 2, uploader: { name: 'Иванов Сергей' }, createdAt: '2024-03-05T00:00:00Z' },
    { id: 'd2', projectId: 'p1', name: 'Смета на монолитные работы.xlsx', filename: 'estimate.xlsx', url: '#', category: 'estimate', version: 1, uploader: { name: 'Администратор' }, createdAt: '2024-02-20T00:00:00Z' },
    { id: 'd3', projectId: 'p1', name: 'Договор подряда №123.pdf', filename: 'contract.pdf', url: '#', category: 'contract', version: 1, uploader: { name: 'Администратор' }, createdAt: '2024-02-15T00:00:00Z' },
  ],
  p2: [], p3: [], p4: [],
}

export const MOCK_CASHFLOWS = {
  p1: [
    { id: 'cf1', type: 'INCOME', amount: 15000000, description: 'Аванс по договору', date: '2024-03-05T00:00:00Z', running: 15000000 },
    { id: 'cf2', type: 'EXPENSE', amount: 3200000, description: 'Закупка материалов', date: '2024-03-10T00:00:00Z', running: 11800000 },
    { id: 'cf3', type: 'EXPENSE', amount: 1800000, description: 'ФОТ март', date: '2024-03-31T00:00:00Z', running: 10000000 },
    { id: 'cf4', type: 'INCOME', amount: 10000000, description: 'Промежуточный платёж', date: '2024-06-01T00:00:00Z', running: 20000000 },
    { id: 'cf5', type: 'EXPENSE', amount: 4500000, description: 'Арматура и опалубка', date: '2024-06-15T00:00:00Z', running: 15500000 },
    { id: 'cf6', type: 'EXPENSE', amount: 2100000, description: 'ФОТ июнь', date: '2024-06-30T00:00:00Z', running: 13400000 },
  ],
  p2: [
    { id: 'cf7', type: 'INCOME', amount: 40000000, description: 'Первый транш', date: '2024-01-20T00:00:00Z', running: 40000000 },
    { id: 'cf8', type: 'EXPENSE', amount: 12000000, description: 'Фундаментные работы', date: '2024-03-15T00:00:00Z', running: 28000000 },
    { id: 'cf9', type: 'EXPENSE', amount: 8000000, description: 'Монолитные работы', date: '2024-06-01T00:00:00Z', running: 20000000 },
    { id: 'cf10', type: 'INCOME', amount: 30000000, description: 'Второй транш', date: '2024-07-01T00:00:00Z', running: 50000000 },
  ],
  p3: [], p4: [],
}

export const MOCK_DASHBOARD = {
  byStatus: { ACTIVE: 2, PAUSED: 1, COMPLETED: 1, CANCELLED: 0 },
  totalBudget: 211000000,
  totalCost: 93500000,
  taskStats: { total: 15, done: 6, inProgress: 3, todo: 6, blocked: 0 },
  stockAlerts: [
    { materialId: 'm3', name: 'Песок строительный', unit: 'м³', balance: 15 },
    { materialId: 'm5', name: 'Фанера 18мм', unit: 'лист', balance: 8 },
  ],
  projectsSummary: [
    { id: 'p1', name: 'ЖК «Солнечный» — корпус 3', status: 'ACTIVE', progress: 17, budget: 45000000, actualCost: 18500000, income: 25000000, expense: 11600000, balance: 13400000, reportsCount: 2 },
    { id: 'p2', name: 'Бизнес-центр «Горизонт»', status: 'ACTIVE', progress: 25, budget: 120000000, actualCost: 43000000, income: 70000000, expense: 20000000, balance: 50000000, reportsCount: 0 },
    { id: 'p3', name: 'Коттеджный посёлок «Лесная опушка»', status: 'COMPLETED', progress: 100, budget: 28000000, actualCost: 26800000, income: 28000000, expense: 26800000, balance: 1200000, reportsCount: 5 },
    { id: 'p4', name: 'Склад «Логистик-Юг»', status: 'PAUSED', progress: 25, budget: 18000000, actualCost: 5200000, income: 5000000, expense: 5200000, balance: -200000, reportsCount: 1 },
  ],
}
