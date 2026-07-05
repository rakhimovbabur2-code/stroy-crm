import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, MapPin, User, Calendar, Loader2, X, Edit2, Trash2 } from 'lucide-react'
import api from '../api/axios'
import { useToast } from '../components/Toast'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

const STATUS_LABELS = { ACTIVE: 'Активный', PAUSED: 'Приостановлен', COMPLETED: 'Завершён', CANCELLED: 'Отменён' }
const STATUS_CLASSES = {
  ACTIVE: 'bg-blue-100 text-blue-700',
  PAUSED: 'bg-amber-100 text-amber-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
  CANCELLED: 'bg-red-100 text-red-700'
}
const fmt = n => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(n)

export default function ProjectsPage() {
  const [projects, setProjects] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [showModal, setShowModal] = useState(false)
  const [editProject, setEditProject] = useState(null)
  const toast = useToast()

  useEffect(() => {
    Promise.all([api.get('/projects'), api.get('/users')])
      .then(([p, u]) => { setProjects(p.data); setUsers(u.data) })
      .finally(() => setLoading(false))
  }, [])

  const filtered = projects.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.address.toLowerCase().includes(search.toLowerCase()) ||
      p.clientName.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'ALL' || p.status === filter
    return matchSearch && matchFilter
  })

  const handleCreate = async (data) => {
    const res = await api.post('/projects', data)
    setProjects(prev => [res.data, ...prev])
    setShowModal(false)
    toast.show(`Проект «${res.data.name}» создан`)
  }

  const handleEdit = async (data) => {
    const res = await api.put(`/projects/${editProject.id}`, data)
    setProjects(prev => prev.map(p => p.id === editProject.id ? { ...p, ...res.data } : p))
    setEditProject(null)
    toast.show('Проект обновлён')
  }

  const handleDelete = async (proj) => {
    if (!confirm(`Удалить проект «${proj.name}»?`)) return
    await api.delete(`/projects/${proj.id}`)
    setProjects(prev => prev.filter(p => p.id !== proj.id))
    toast.show('Проект удалён', 'warning')
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  )

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Проекты</h1>
          <p className="text-gray-500 text-sm mt-0.5">{filtered.length} объектов</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Новый проект
        </button>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-56">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Поиск по названию, адресу, заказчику..."
            className="input pl-9"
          />
        </div>
        <div className="flex gap-1 bg-white border border-gray-200 rounded-lg p-1">
          {['ALL', 'ACTIVE', 'PAUSED', 'COMPLETED', 'CANCELLED'].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                filter === s ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {s === 'ALL' ? 'Все' : STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(p => (
          <ProjectCard
            key={p.id}
            project={p}
            onEdit={() => setEditProject(p)}
            onDelete={() => handleDelete(p)}
          />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 text-center py-16 text-gray-400">
            <p className="text-lg font-medium">Проекты не найдены</p>
            <button onClick={() => setShowModal(true)} className="btn-primary mt-4 mx-auto">
              <Plus className="w-4 h-4" /> Создать первый проект
            </button>
          </div>
        )}
      </div>

      {showModal && (
        <ProjectModal
          users={users}
          onClose={() => setShowModal(false)}
          onSubmit={handleCreate}
          title="Новый проект"
        />
      )}
      {editProject && (
        <ProjectModal
          users={users}
          initial={editProject}
          onClose={() => setEditProject(null)}
          onSubmit={handleEdit}
          title="Редактировать проект"
        />
      )}
    </div>
  )
}

function ProjectCard({ project: p, onEdit, onDelete }) {
  const tasks = p.tasks || []
  const done = tasks.filter(t => t.status === 'DONE').length
  const progress = tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0
  return (
    <div className="card p-5 hover:shadow-md transition-shadow group flex flex-col">
      <div className="flex items-start justify-between mb-3">
        <Link to={`/projects/${p.id}`} className="flex-1 pr-2">
          <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">{p.name}</h3>
        </Link>
        <div className="flex items-center gap-1 flex-shrink-0">
          <span className={`badge ${STATUS_CLASSES[p.status]}`}>{STATUS_LABELS[p.status]}</span>
          <button onClick={e => { e.preventDefault(); onEdit() }} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-blue-600 transition-colors ml-1">
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button onClick={e => { e.preventDefault(); onDelete() }} className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600 transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <Link to={`/projects/${p.id}`} className="flex-1">
        <div className="space-y-1.5 text-sm text-gray-500">
          <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 flex-shrink-0" /><span className="truncate">{p.address}</span></div>
          <div className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 flex-shrink-0" /><span className="truncate">{p.clientName}</span></div>
          {p.startDate && (
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{format(new Date(p.startDate), 'd MMM yyyy', { locale: ru })}</span>
              {p.endDate && <><span>—</span><span>{format(new Date(p.endDate), 'd MMM yyyy', { locale: ru })}</span></>}
            </div>
          )}
        </div>
        <div className="mt-4 pt-3 border-t border-gray-100">
          <div className="flex justify-between text-xs text-gray-500 mb-1.5">
            <span>Прораб: <span className="font-medium text-gray-700">{p.foreman?.name || '—'}</span></span>
            <span className="font-medium">{fmt(p.budget)}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-gray-100 rounded-full h-1.5">
              <div className="bg-blue-500 h-1.5 rounded-full transition-all" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="text-xs text-gray-400 w-8 text-right">{progress}%</span>
          </div>
          {p._count && (
            <div className="flex gap-3 mt-2 text-xs text-gray-400">
              <span>{p._count.tasks} задач</span>
              <span>{p._count.documents} документов</span>
            </div>
          )}
        </div>
      </Link>
    </div>
  )
}

function ProjectModal({ users, initial, onClose, onSubmit, title }) {
  const toDate = v => v ? (typeof v === 'string' ? v.slice(0, 10) : '') : ''
  const [form, setForm] = useState({
    name: initial?.name || '',
    address: initial?.address || '',
    clientName: initial?.clientName || '',
    clientPhone: initial?.clientPhone || '',
    clientEmail: initial?.clientEmail || '',
    startDate: toDate(initial?.startDate),
    endDate: toDate(initial?.endDate),
    budget: initial?.budget || '',
    status: initial?.status || 'ACTIVE',
    managerId: initial?.managerId || '',
    foremanId: initial?.foremanId || '',
    description: initial?.description || ''
  })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async e => {
    e.preventDefault()
    setSaving(true)
    try { await onSubmit(form) } finally { setSaving(false) }
  }

  const managers = users.filter(u => ['ADMIN', 'MANAGER'].includes(u.role))
  const foremen = users.filter(u => ['FOREMAN', 'ADMIN', 'MANAGER'].includes(u.role))

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white rounded-t-2xl z-10">
          <h2 className="font-semibold text-gray-900 text-lg">{title}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Название объекта *</label>
              <input required value={form.name} onChange={e => set('name', e.target.value)} className="input" placeholder="ЖК «Солнечный» — корпус 1" />
            </div>
            <div className="col-span-2">
              <label className="label">Адрес *</label>
              <input required value={form.address} onChange={e => set('address', e.target.value)} className="input" placeholder="г. Москва, ул. Примерная, 10" />
            </div>

            <div className="col-span-2 border-t pt-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Заказчик</p>
            </div>
            <div>
              <label className="label">Организация / ФИО *</label>
              <input required value={form.clientName} onChange={e => set('clientName', e.target.value)} className="input" placeholder="ООО «Девелопмент»" />
            </div>
            <div>
              <label className="label">Телефон заказчика</label>
              <input value={form.clientPhone} onChange={e => set('clientPhone', e.target.value)} className="input" placeholder="+7 495 000-00-00" />
            </div>
            <div className="col-span-2">
              <label className="label">Email заказчика</label>
              <input type="email" value={form.clientEmail} onChange={e => set('clientEmail', e.target.value)} className="input" placeholder="client@example.com" />
            </div>

            <div className="col-span-2 border-t pt-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Сроки и бюджет</p>
            </div>
            <div>
              <label className="label">Дата начала *</label>
              <input required type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} className="input" />
            </div>
            <div>
              <label className="label">Дата окончания</label>
              <input type="date" value={form.endDate} onChange={e => set('endDate', e.target.value)} className="input" />
            </div>
            <div>
              <label className="label">Бюджет (₽)</label>
              <input type="number" min="0" value={form.budget} onChange={e => set('budget', e.target.value)} className="input" placeholder="5 000 000" />
            </div>
            <div>
              <label className="label">Статус</label>
              <select value={form.status} onChange={e => set('status', e.target.value)} className="input">
                <option value="ACTIVE">Активный</option>
                <option value="PAUSED">Приостановлен</option>
                <option value="COMPLETED">Завершён</option>
                <option value="CANCELLED">Отменён</option>
              </select>
            </div>

            <div className="col-span-2 border-t pt-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Ответственные</p>
            </div>
            <div>
              <label className="label">Менеджер проекта</label>
              <select value={form.managerId} onChange={e => set('managerId', e.target.value)} className="input">
                <option value="">— не назначен —</option>
                {managers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Прораб</label>
              <select value={form.foremanId} onChange={e => set('foremanId', e.target.value)} className="input">
                <option value="">— не назначен —</option>
                {foremen.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role === 'FOREMAN' ? 'Прораб' : u.role === 'MANAGER' ? 'Менеджер' : 'Админ'})</option>)}
              </select>
            </div>

            <div className="col-span-2">
              <label className="label">Описание проекта</label>
              <textarea rows={3} value={form.description} onChange={e => set('description', e.target.value)} className="input resize-none" placeholder="Краткое описание объекта, особенности..." />
            </div>
          </div>
          <div className="flex gap-3 pt-5 mt-2 border-t">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Отмена</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {initial ? 'Сохранить изменения' : 'Создать проект'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
