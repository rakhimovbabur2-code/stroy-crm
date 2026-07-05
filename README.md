# СтройCRM — система управления строительством

Полноценная CRM для строительной компании: проекты, рабочие, склад, документы, аналитика.

## Стек
- **Frontend:** React + Vite + TailwindCSS + Recharts
- **Backend:** Node.js + Express + Prisma ORM
- **Database:** PostgreSQL

## Быстрый старт

### 1. Настройте PostgreSQL
Создайте базу данных:
```sql
CREATE DATABASE construction_crm;
```

### 2. Настройте бэкенд
```bash
cd server
cp .env.example .env
# Отредактируйте .env — укажите ваши данные PostgreSQL
npm install
npx prisma generate
npx prisma db push
node src/seed.js   # Загрузить тестовые данные
npm run dev
```

### 3. Запустите фронтенд
```bash
cd client
npm install
npm run dev
```

### 4. Откройте браузер
```
http://localhost:5173
```

## Тестовые аккаунты
| Email | Пароль | Роль |
|-------|--------|------|
| admin@crm.ru | admin123 | Администратор |
| manager@crm.ru | manager123 | Менеджер |
| foreman@crm.ru | foreman123 | Прораб |

## Модули
1. **Дашборд** — общая статистика, графики
2. **Проекты** — карточки объектов, WBS, журнал работ, закупки, документы
3. **Сотрудники** — управление персоналом и ролями
4. **Склад и закупки** — движение ТМЦ, остатки, поставщики
5. **Документация** — хранилище файлов с версионированием
6. **Аналитика** — Cash Flow, план/факт, прогресс проектов

## API Endpoints
- `POST /api/auth/login` — вход
- `GET /api/projects` — список проектов
- `GET /api/projects/:id` — детали проекта
- `GET /api/analytics/dashboard` — дашборд
- `GET /api/analytics/cashflow/:projectId` — денежный поток
- И другие CRUD-эндпоинты для всех модулей
