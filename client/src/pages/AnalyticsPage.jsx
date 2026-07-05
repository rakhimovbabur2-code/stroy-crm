import { useState, useEffect } from 'react'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, AreaChart, Area
} from 'recharts'
import { TrendingUp, TrendingDown, Wallet, BarChart3, Plus, X, Loader2 } from 'lucide-react'
import api from '../api/axios'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

const fmt = n => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(n)

export default function AnalyticsPage() {
  const [dashboard, setDashboard] = useState(null)
  const [projects, setProjects] = useState([])
  const [selectedProject, setSelectedProject] = useState('')
  const [cashflow, setCashflow] = useState(null)
  const [loading, setLoading] = useState(true)
  const [cfLoading, setCfLoading] = useState(false)
  const [showCfModal, setShowCfModal] = useState(false)

  useEffect(() => {
    Promise.all([api.get('/analytics/dashboard'), api.get('/projects')])
      .then(([d, p]) => {
        setDashboard(d.data)
        setProjects(p.data)
        if (p.data.length > 0) setSelectedProject(p.data[0].id)
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!selectedProject) return
    setCfLoading(true)
    api.get(`/analytics/cashflow/${selectedProject}`)
      .then(r => setCashflow(r.data))
      .finally(() => setCfLoading(false))
  }, [selectedProject])

  const handleAddCashflow = async (data) => {
    await api.post(`/analytics/cashflow/${selectedProject}`, data)
    const r = await api.get(`/analytics/cashflow/${selectedProject}`)
    setCashflow(r.data)
    setShowCfModal(false)
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  )

  const progressData = dashboard?.projectsSummary?.map(p => ({
    name: p.name.length > 18 ? p.name.slice(0, 16) + '…' : p.name,
    Прогресс: p.progress,
    'Бюджет (М₽)': +(p.budget / 1e6).toFixed(2),
    'Затраты (М₽)': +(p.actualCost / 1e6).toFixed(2)
  })) || []

  const cfChartData = cashflow?.flows?.map(f => ({
    date: format(new Date(f.date), 'd MMM', { locale: ru }),
    'Баланс': +f.running.toFixed(0),
    'Доход': f.type === 'INCOME' ? +f.amount.toFixed(0) : 0,
    'Расход': f.type === 'EXPENSE' ? +f.amount.toFixed(0) : 0,
  })) || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Аналитика</h1>
        <p className="text-gray-500 text-sm mt-0.5">Финансовые показатели и прогресс проектов</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          icon={<Wallet className="w-5 h-5 text-blue-600" />}
          bg="bg-blue-50"
          label="Общий бюджет"
          value={fmt(dashboard?.totalBudget || 0)}
        />
        <StatCard
          icon={<TrendingDown className="w-5 h-5 text-red-500" />}
          bg="bg-red-50"
          label="Общие затраты"
          value={fmt(dashboard?.totalCost || 0)}
        />
        <StatCard
          icon={<TrendingUp className="w-5 h-5 text-emerald-600" />}
          bg="bg-emerald-50"
          label="Бюджетный остаток"
          value={fmt((dashboard?.totalBudget || 0) - (dashboard?.totalCost || 0))}
          positive={(dashboard?.totalBudget || 0) - (dashboard?.totalCost || 0) >= 0}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Прогресс по проектам (%)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={progressData} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={110} />
              <Tooltip formatter={v => [`${v}%`, 'Прогресс']} />
              <Bar dataKey="Прогресс" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Бюджет vs Затраты (млн ₽)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={progressData} margin={{ top: 0, right: 20, left: 0, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => [`${v} млн ₽`]} />
              <Legend />
              <Bar dataKey="Бюджет (М₽)" fill="#dbeafe" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Затраты (М₽)" fill="#3b82f6" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h3 className="font-semibold text-gray-800">Cash Flow по проекту</h3>
          <div className="flex gap-2 items-center">
            <select
              value={selectedProject}
              onChange={e => setSelectedProject(e.target.value)}
              className="input w-56 text-sm"
            >
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <button onClick={() => setShowCfModal(true)} className="btn-primary">
              <Plus className="w-4 h-4" /> Запись
            </button>
          </div>
        </div>

        {cashflow && (
          <div className="grid grid-cols-3 gap-4 mb-5">
            <div className="bg-emerald-50 rounded-xl p-3 text-center">
              <p className="text-xs text-emerald-600 font-medium">Доходы</p>
              <p className="text-lg font-bold text-emerald-700">{fmt(cashflow.income)}</p>
            </div>
            <div className="bg-red-50 rounded-xl p-3 text-center">
              <p className="text-xs text-red-600 font-medium">Расходы</p>
              <p className="text-lg font-bold text-red-700">{fmt(cashflow.expense)}</p>
            </div>
            <div className={`${cashflow.balance >= 0 ? 'bg-blue-50' : 'bg-amber-50'} rounded-xl p-3 text-center`}>
              <p className={`text-xs font-medium ${cashflow.balance >= 0 ? 'text-blue-600' : 'text-amber-600'}`}>Баланс</p>
              <p className={`text-lg font-bold ${cashflow.balance >= 0 ? 'text-blue-700' : 'text-amber-700'}`}>{fmt(cashflow.balance)}</p>
            </div>
          </div>
        )}

        {cfLoading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : cfChartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={cfChartData} margin={{ top: 5, right: 20, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v / 1e6).toFixed(1)}М`} />
              <Tooltip formatter={v => fmt(v)} />
              <Legend />
              <Area type="monotone" dataKey="Баланс" stroke="#3b82f6" fill="url(#balGrad)" strokeWidth={2} />
              <Bar dataKey="Доход" fill="#10b981" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Расход" fill="#ef4444" radius={[3, 3, 0, 0]} />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center py-12 text-gray-400">
            <BarChart3 className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p>Нет данных о движении денежных средств</p>
          </div>
        )}
      </div>

      {showCfModal && (
        <CashflowModal onClose={() => setShowCfModal(false)} onSubmit={handleAddCashflow} />
      )}
    </div>
  )
}

function StatCard({ icon, bg, label, value, positive }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className={`${bg} p-2 rounded-lg`}>{icon}</div>
        <span className="text-sm text-gray-500">{label}</span>
      </div>
      <p className={`text-2xl font-bold ${positive === false ? 'text-red-600' : positive === true ? 'text-emerald-600' : 'text-gray-900'}`}>
        {value}
      </p>
    </div>
  )
}

function CashflowModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    type: 'INCOME', amount: '', description: '',
    date: format(new Date(), 'yyyy-MM-dd')
  })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const handle = async e => { e.preventDefault(); setSaving(true); try { await onSubmit(form) } finally { setSaving(false) } }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="font-semibold">Запись Cash Flow</h2>
          <button onClick={onClose}><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handle} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Тип</label>
              <select value={form.type} onChange={e => set('type', e.target.value)} className="input">
                <option value="INCOME">Доход</option>
                <option value="EXPENSE">Расход</option>
              </select>
            </div>
            <div>
              <label className="label">Дата</label>
              <input type="date" value={form.date} onChange={e => set('date', e.target.value)} className="input" />
            </div>
          </div>
          <div>
            <label className="label">Сумма (₽) *</label>
            <input required type="number" min="1" value={form.amount} onChange={e => set('amount', e.target.value)} className="input" placeholder="1000000" />
          </div>
          <div>
            <label className="label">Описание</label>
            <input value={form.description} onChange={e => set('description', e.target.value)} className="input" placeholder="Аванс по договору, оплата материалов..." />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Отмена</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />} Сохранить
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
