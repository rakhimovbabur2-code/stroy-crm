import { useState, useEffect } from 'react'
import { Plus, Phone, Mail, X, Loader2, Search, Trash2, Edit2, UserPlus } from 'lucide-react'
import api from '../api/axios'
import { useToast } from '../components/Toast'

const ROLE_LABELS = { ADMIN: 'Администратор', MANAGER: 'Менеджер', FOREMAN: 'Прораб', WORKER: 'Рабочий' }
const ROLE_CLASSES = {
  ADMIN: 'bg-purple-100 text-purple-700',
  MANAGER: 'bg-blue-100 text-blue-700',
  FOREMAN: 'bg-amber-100 text-amber-700',
  WORKER: 'bg-gray-100 text-gray-600'
}

export default function WorkersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('ALL')
  const [showModal, setShowModal] = useState(false)
  const [editUser, setEditUser] = useState(null)
  const toast = useToast()

  useEffect(() => {
    api.get('/users').then(r => setUsers(r.data)).finally(() => setLoading(false))
  }, [])

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    const matchRole = filterRole === 'ALL' || u.role === filterRole
    return matchSearch && matchRole
  })

  const handleCreate = async (data) => {
    const res = await api.post('/auth/register', data)
    setUsers(prev => [...prev, res.data.user])
    setShowModal(false)
    toast.show(`Сотрудник «${res.data.user.name}» добавлен`)
  }

  const handleEdit = async (data) => {
    const res = await api.put(`/users/${editUser.id}`, data)
    setUsers(prev => prev.map(u => u.id === editUser.id ? res.data : u))
    setEditUser(null)
    toast.show('Данные сотрудника обновлены')
  }

  const handleDelete = async (user) => {
    if (!confirm(`Удалить сотрудника «${user.name}»?\nЭто действие нельзя отменить.`)) return
    await api.delete(`/users/${user.id}`)
    setUsers(prev => prev.filter(u => u.id !== user.id))
    toast.show(`Сотрудник «${user.name}» удалён`, 'warning')
  }

  const byRole = Object.entries(ROLE_LABELS).map(([role, label]) => ({
    role, label, count: users.filter(u => u.role === role).length
  }))

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  )

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Сотрудники</h1>
          <p className="text-gray-500 text-sm mt-0.5">{users.length} человек в системе</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Добавить сотрудника
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {byRole.map(({ role, label, count }) => (
          <button
            key={role}
            onClick={() => setFilterRole(filterRole === role ? 'ALL' : role)}
            className={`card p-4 text-left transition-all ${filterRole === role ? 'ring-2 ring-blue-500' : 'hover:shadow-md'}`}
          >
            <div className={`badge ${ROLE_CLASSES[role]} mb-2`}>{label}</div>
            <p className="text-2xl font-bold text-gray-900">{count}</p>
          </button>
        ))}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Поиск по имени или email..."
          className="input pl-9 max-w-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(u => (
          <div key={u.id} className="card p-5 flex items-start gap-4 group hover:shadow-md transition-shadow">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-lg text-white
              ${ u.role === 'ADMIN' ? 'bg-gradient-to-br from-purple-500 to-purple-700' :
                 u.role === 'MANAGER' ? 'bg-gradient-to-br from-blue-500 to-blue-700' :
                 u.role === 'FOREMAN' ? 'bg-gradient-to-br from-amber-500 to-amber-700' :
                 'bg-gradient-to-br from-gray-400 to-gray-600' }`}>
              {u.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <p className="font-semibold text-gray-800 truncate">{u.name}</p>
                <span className={`badge flex-shrink-0 ${ROLE_CLASSES[u.role]}`}>{ROLE_LABELS[u.role]}</span>
              </div>
              <div className="space-y-1">
                {u.email && (
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Mail className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{u.email}</span>
                  </div>
                )}
                {u.phone && (
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Phone className="w-3 h-3 flex-shrink-0" />
                    <span>{u.phone}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => setEditUser(u)}
                className="p-1.5 hover:bg-blue-50 rounded-lg text-gray-400 hover:text-blue-600"
                title="Редактировать"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDelete(u)}
                className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600"
                title="Удалить"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 text-center py-16 text-gray-400">
            <UserPlus className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="font-medium">Сотрудники не найдены</p>
            <button onClick={() => setShowModal(true)} className="btn-primary mt-3 mx-auto">
              <Plus className="w-4 h-4" /> Добавить сотрудника
            </button>
          </div>
        )}
      </div>

      {showModal && (
        <UserModal
          onClose={() => setShowModal(false)}
          onSubmit={handleCreate}
          title="Добавить сотрудника"
          isNew
        />
      )}
      {editUser && (
        <UserModal
          initial={editUser}
          onClose={() => setEditUser(null)}
          onSubmit={handleEdit}
          title="Редактировать сотрудника"
        />
      )}
    </div>
  )
}

function UserModal({ initial, onClose, onSubmit, title, isNew }) {
  const [form, setForm] = useState({
    name: initial?.name || '',
    email: initial?.email || '',
    phone: initial?.phone || '',
    role: initial?.role || 'WORKER',
    password: ''
  })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handle = async e => {
    e.preventDefault()
    setSaving(true)
    try { await onSubmit(form) } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="font-semibold">{title}</h2>
          <button onClick={onClose}><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handle} className="p-5 space-y-4">
          <div>
            <label className="label">ФИО *</label>
            <input required value={form.name} onChange={e => set('name', e.target.value)} className="input" placeholder="Иванов Иван Иванович" />
          </div>
          <div>
            <label className="label">Email *</label>
            <input required type="email" value={form.email} onChange={e => set('email', e.target.value)} className="input" disabled={!isNew} />
          </div>
          {isNew && (
            <div>
              <label className="label">Пароль *</label>
              <input required type="password" value={form.password} onChange={e => set('password', e.target.value)} className="input" minLength={6} />
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Телефон</label>
              <input value={form.phone} onChange={e => set('phone', e.target.value)} className="input" placeholder="+7 900 000-00-00" />
            </div>
            <div>
              <label className="label">Роль</label>
              <select value={form.role} onChange={e => set('role', e.target.value)} className="input">
                {Object.entries(ROLE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Отмена</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {isNew ? 'Добавить' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
