import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  FolderKanban, CheckCircle2, Clock, AlertTriangle,
  TrendingUp, TrendingDown, Wallet, Package, ArrowRight
} from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import api from '../api/axios'

const fmt = n => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(n)
const STATUS_LABELS = { ACTIVE: 'Активные', PAUSED: 'Приостановлены', COMPLETED: 'Завершены', CANCELLED: 'Отменены' }
const STATUS_COLORS = { ACTIVE: '#3b82f6', PAUSED: '#f59e0b', COMPLETED: '#10b981', CANCELLED: '#ef4444' }
const TASK_STATUS_LABELS = { done: 'Завершено', inProgress: 'В работе', todo: 'Ожидает', blocked: 'Заблокировано' }
const TASK_COLORS = ['#10b981', '#3b82f6', '#94a3b8', '#ef4444']

export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/analytics/dashboard')
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  )

  if (!data) return <div className="text-gray-500 text-center py-20">Ошибка загрузки данных</div>

  const projectPie = Object.entries(data.byStatus)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => ({ name: STATUS_LABELS[k], value: v, color: STATUS_COLORS[k] }))

  const taskPie = [
    { name: 'Завершено', value: data.taskStats.done, color: '#10b981' },
    { name: 'В работе', value: data.taskStats.inProgress, color: '#3b82f6' },
    { name: 'Ожидает', value: data.taskStats.todo, color: '#94a3b8' },
    { name: 'Заблокировано', value: data.taskStats.blocked, color: '#ef4444' },
  ].filter(i => i.value > 0)

  const budgetBar = data.projectsSummary.slice(0, 6).map(p => ({
    name: p.name.length > 20 ? p.name.slice(0, 18) + '…' : p.name,
    Бюджет: p.budget,
    Затраты: p.actualCost
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Дашборд</h1>
          <p className="text-gray-500 text-sm mt-0.5">Общая сводка по проектам</p>
        </div>
        <Link to="/projects" className="btn-primary">
          <FolderKanban className="w-4 h-4" />
          Все проекты
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<FolderKanban className="w-5 h-5 text-blue-600" />}
          bg="bg-blue-50"
          label="Активных проектов"
          value={data.byStatus.ACTIVE}
          sub={`Всего: ${Object.values(data.byStatus).reduce((a, b) => a + b, 0)}`}
        />
        <StatCard
          icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
          bg="bg-emerald-50"
          label="Задач выполнено"
          value={data.taskStats.done}
          sub={`Из ${data.taskStats.total} всего`}
        />
        <StatCard
          icon={<Wallet className="w-5 h-5 text-violet-600" />}
          bg="bg-violet-50"
          label="Общий бюджет"
          value={fmt(data.totalBudget)}
          sub={`Затраты: ${fmt(data.totalCost)}`}
        />
        <StatCard
          icon={<Package className="w-5 h-5 text-amber-600" />}
          bg="bg-amber-50"
          label="Склад: мало материалов"
          value={data.stockAlerts.length}
          sub={data.stockAlerts.length > 0 ? data.stockAlerts.map(a => a.name).join(', ').slice(0, 30) + '…' : 'Всё в норме'}
          warn={data.stockAlerts.length > 0}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Статусы проектов</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={projectPie} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                {projectPie.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip formatter={(val, name) => [val, name]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-2 mt-2">
            {projectPie.map((item, i) => (
              <span key={i} className="flex items-center gap-1.5 text-xs text-gray-600">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: item.color }}></span>
                {item.name}: {item.value}
              </span>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Задачи по статусам</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={taskPie} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                {taskPie.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-2 mt-2">
            {taskPie.map((item, i) => (
              <span key={i} className="flex items-center gap-1.5 text-xs text-gray-600">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: item.color }}></span>
                {item.name}: {item.value}
              </span>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Бюджет vs Затраты</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={budgetBar} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-35} textAnchor="end" />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `${(v / 1e6).toFixed(1)}М`} />
              <Tooltip formatter={v => fmt(v)} />
              <Bar dataKey="Бюджет" fill="#dbeafe" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Затраты" fill="#3b82f6" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">Проекты</h3>
          <Link to="/projects" className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1">
            Все <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="table-th">Проект</th>
                <th className="table-th">Статус</th>
                <th className="table-th">Прогресс</th>
                <th className="table-th">Бюджет</th>
                <th className="table-th">Затраты</th>
                <th className="table-th">Баланс</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.projectsSummary.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="table-td">
                    <Link to={`/projects/${p.id}`} className="font-medium text-blue-600 hover:text-blue-800">{p.name}</Link>
                  </td>
                  <td className="table-td">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-100 rounded-full h-1.5 min-w-16">
                        <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${p.progress}%` }}></div>
                      </div>
                      <span className="text-xs text-gray-500 w-8">{p.progress}%</span>
                    </div>
                  </td>
                  <td className="table-td font-mono text-xs">{fmt(p.budget)}</td>
                  <td className="table-td font-mono text-xs">{fmt(p.actualCost)}</td>
                  <td className="table-td">
                    <span className={`font-mono text-xs font-medium ${p.balance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {p.balance >= 0 ? '+' : ''}{fmt(p.balance)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {data.stockAlerts.length > 0 && (
        <div className="card border-amber-200 bg-amber-50 p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <h3 className="font-semibold text-amber-800">Заканчивается на складе</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {data.stockAlerts.map(m => (
              <div key={m.materialId} className="bg-white border border-amber-200 rounded-lg px-3 py-2">
                <p className="text-sm font-medium text-gray-700">{m.name}</p>
                <p className="text-xs text-amber-600 mt-0.5">{m.balance} {m.unit}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ icon, bg, label, value, sub, warn }) {
  return (
    <div className={`card p-5 ${warn ? 'border-amber-300' : ''}`}>
      <div className="flex items-center gap-3 mb-3">
        <div className={`${bg} p-2 rounded-lg`}>{icon}</div>
        <span className="text-sm text-gray-500">{label}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1 truncate">{sub}</p>}
    </div>
  )
}

function StatusBadge({ status }) {
  const map = {
    ACTIVE: 'bg-blue-100 text-blue-700',
    PAUSED: 'bg-amber-100 text-amber-700',
    COMPLETED: 'bg-emerald-100 text-emerald-700',
    CANCELLED: 'bg-red-100 text-red-700'
  }
  return <span className={`badge ${map[status] || 'bg-gray-100 text-gray-600'}`}>{STATUS_LABELS[status] || status}</span>
}
