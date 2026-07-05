import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Clock, Circle, Ban, Plus, Edit2, Loader2, X, FileText, Trash2, UserPlus, Users } from 'lucide-react'
import api from '../api/axios'
import { useToast } from '../components/Toast'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

const fmt = n => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(n)

const TASK_STATUS = {
  TODO: { label: 'Ожидает', icon: Circle, cls: 'text-gray-400' },
  IN_PROGRESS: { label: 'В работе', icon: Clock, cls: 'text-blue-500' },
  DONE: { label: 'Готово', icon: CheckCircle2, cls: 'text-emerald-500' },
  BLOCKED: { label: 'Заблокировано', icon: Ban, cls: 'text-red-500' }
}

const PROJECT_STATUS = {
  ACTIVE: 'bg-blue-100 text-blue-700',
  PAUSED: 'bg-amber-100 text-amber-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
  CANCELLED: 'bg-red-100 text-red-700'
}
const PROJECT_STATUS_LABELS = { ACTIVE: 'Активный', PAUSED: 'Приостановлен', COMPLETED: 'Завершён', CANCELLED: 'Отменён' }

const ROLE_LABELS = { ADMIN: 'Администратор', MANAGER: 'Менеджер', FOREMAN: 'Прораб', WORKER: 'Рабочий' }

const TABS = [
  { id: 'overview', label: 'Обзор' },
  { id: 'tasks', label: 'Задачи (WBS)' },
  { id: 'team', label: 'Команда' },
  { id: 'reports', label: 'Журнал работ' },
  { id: 'purchases', label: 'Закупки' },
  { id: 'documents', label: 'Документы' },
]

export default function ProjectDetailPage() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [users, setUsers] = useState([])
  const [reports, setReports] = useState([])
  const [purchases, setPurchases] = useState([])
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('overview')
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const toast = useToast()

  useEffect(() => {
    Promise.all([
      api.get(`/projects/${id}`),
      api.get(`/projects/${id}/reports`),
      api.get(`/projects/${id}/purchases`),
      api.get(`/projects/${id}/documents`),
      api.get('/users')
    ]).then(([p, r, pu, d, u]) => {
      setProject(p.data)
      setReports(r.data)
      setPurchases(pu.data)
      setDocuments(d.data)
      setUsers(u.data)
    }).finally(() => setLoading(false))
  }, [id])

  const handleAddTask = async (data) => {
    const res = await api.post(`/projects/${id}/tasks`, data)
    setProject(prev => ({ ...prev, tasks: [...prev.tasks, res.data] }))
    setShowTaskModal(false)
    toast.show(`Задача «${res.data.name}» добавлена`)
  }

  const handleDeleteTask = async (taskId, taskName) => {
    if (!confirm(`Удалить задачу «${taskName}»?`)) return
    await api.delete(`/projects/${id}/tasks/${taskId}`)
    setProject(prev => ({
      ...prev,
      tasks: prev.tasks.filter(t => t.id !== taskId),
      _count: { ...prev._count, tasks: prev._count.tasks - 1 }
    }))
    toast.show('Задача удалена', 'warning')
  }

  const handleTaskStatusChange = async (taskId, status) => {
    await api.put(`/projects/${id}/tasks/${taskId}`, { status })
    setProject(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === taskId ? { ...t, status } : t)
    }))
    toast.show('Статус задачи обновлён')
  }

  const handleAddMember = async (userId) => {
    await api.post(`/projects/${id}/members`, { userId })
    const user = users.find(u => u.id === userId)
    if (!user) return
    setProject(prev => ({
      ...prev,
      members: [...(prev.members || []).filter(m => m.id !== userId), user]
    }))
    toast.show(`${user.name} добавлен в команду`)
  }

  const handleRemoveMember = async (userId) => {
    const member = project.members?.find(m => m.id === userId)
    if (!confirm(`Убрать ${member?.name} из команды?`)) return
    setProject(prev => ({ ...prev, members: (prev.members || []).filter(m => m.id !== userId) }))
    toast.show('Сотрудник убран из команды', 'warning')
  }

  const handleEditProject = async (data) => {
    const res = await api.put(`/projects/${id}`, data)
    setProject(prev => ({ ...prev, ...res.data }))
    setShowEditModal(false)
    toast.show('Проект обновлён')
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  )
  if (!project) return <div className="text-center py-20 text-gray-400">Проект не найден</div>

  const tasksDone = project.tasks?.filter(t => t.status === 'DONE').length || 0
  const tasksTotal = project.tasks?.length || 0
  const progress = tasksTotal > 0 ? Math.round((tasksDone / tasksTotal) * 100) : 0

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link to="/projects" className="p-2 hover:bg-gray-100 rounded-lg text-gray-500">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-bold text-gray-900">{project.name}</h1>
            <span className={`badge ${PROJECT_STATUS[project.status]}`}>{PROJECT_STATUS_LABELS[project.status]}</span>
          </div>
          <p className="text-sm text-gray-500 mt-0.5">{project.address}</p>
        </div>
        <button
          onClick={() => setShowEditModal(true)}
          className="btn-secondary"
        >
          <Edit2 className="w-4 h-4" /> Редактировать
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-xs text-gray-500 mb-1">Заказчик</p>
          <p className="font-semibold text-sm text-gray-800">{project.clientName}</p>
          {project.clientPhone && <p className="text-xs text-gray-400 mt-0.5">{project.clientPhone}</p>}
        </div>
        <div className="card p-4">
          <p className="text-xs text-gray-500 mb-1">Прораб</p>
          <p className="font-semibold text-sm text-gray-800">{project.foreman?.name || '—'}</p>
          <p className="text-xs text-gray-400 mt-0.5">Менеджер: {project.manager?.name || '—'}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-gray-500 mb-1">Бюджет</p>
          <p className="font-semibold text-sm text-gray-800">{fmt(project.budget)}</p>
          <p className="text-xs text-gray-400 mt-0.5">Затраты: {fmt(project.actualCost)}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-gray-500 mb-2">Прогресс задач</p>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-gray-100 rounded-full h-2">
              <div className="bg-blue-500 h-2 rounded-full transition-all" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="text-sm font-bold text-gray-700">{progress}%</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">{tasksDone} / {tasksTotal} задач</p>
        </div>
      </div>

      <div className="border-b border-gray-200 flex gap-0 overflow-x-auto">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              tab === t.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && <OverviewTab project={project} />}
      {tab === 'tasks' && (
        <TasksTab
          tasks={project.tasks || []}
          users={users}
          onAddTask={() => setShowTaskModal(true)}
          onStatusChange={handleTaskStatusChange}
          onDelete={handleDeleteTask}
        />
      )}
      {tab === 'team' && (
        <TeamTab
          members={project.members || []}
          allUsers={users}
          managerId={project.managerId}
          foremanId={project.foremanId}
          onAdd={handleAddMember}
          onRemove={handleRemoveMember}
        />
      )}
      {tab === 'reports' && <ReportsTab reports={reports} projectId={id} onAdd={r => setReports(p => [r, ...p])} />}
      {tab === 'purchases' && <PurchasesTab purchases={purchases} />}
      {tab === 'documents' && <DocumentsTab documents={documents} projectId={id} onAdd={d => setDocuments(p => [d, ...p])} />}

      {showTaskModal && (
        <TaskModal users={users} onClose={() => setShowTaskModal(false)} onSubmit={handleAddTask} />
      )}
      {showEditModal && (
        <ProjectEditModal
          project={project}
          users={users}
          onClose={() => setShowEditModal(false)}
          onSubmit={handleEditProject}
        />
      )}
    </div>
  )
}

function OverviewTab({ project: p }) {
  const start = p.startDate ? format(new Date(p.startDate), 'd MMMM yyyy', { locale: ru }) : '—'
  const end = p.endDate ? format(new Date(p.endDate), 'd MMMM yyyy', { locale: ru }) : '—'

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="card p-5">
        <h3 className="font-semibold text-gray-800 mb-3">Информация об объекте</h3>
        <dl className="space-y-2 text-sm">
          <Row label="Адрес" value={p.address} />
          <Row label="Заказчик" value={p.clientName} />
          <Row label="Телефон" value={p.clientPhone || '—'} />
          <Row label="Email" value={p.clientEmail || '—'} />
          <Row label="Дата начала" value={start} />
          <Row label="Дата окончания" value={end} />
          <Row label="Менеджер" value={p.manager?.name || '—'} />
          <Row label="Прораб" value={p.foreman?.name || '—'} />
        </dl>
      </div>
      <div className="card p-5">
        <h3 className="font-semibold text-gray-800 mb-3">Финансы</h3>
        <dl className="space-y-2 text-sm">
          <Row label="Бюджет" value={fmt(p.budget)} />
          <Row label="Фактические затраты" value={fmt(p.actualCost)} />
          <Row
            label="Остаток"
            value={fmt(p.budget - p.actualCost)}
            cls={p.budget - p.actualCost >= 0 ? 'text-emerald-600 font-medium' : 'text-red-600 font-medium'}
          />
        </dl>
        {p.description && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500 mb-1">Описание</p>
            <p className="text-sm text-gray-700">{p.description}</p>
          </div>
        )}
      </div>
    </div>
  )
}

function Row({ label, value, cls = '' }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-gray-500 flex-shrink-0">{label}</dt>
      <dd className={`font-medium text-gray-800 text-right ${cls}`}>{value}</dd>
    </div>
  )
}

function TasksTab({ tasks, users, onAddTask, onStatusChange, onDelete }) {
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-gray-500">{tasks.length} задач в WBS</p>
          <div className="flex gap-3 mt-1 text-xs text-gray-400">
            {Object.entries(TASK_STATUS).map(([k, v]) => {
              const n = tasks.filter(t => t.status === k).length
              if (!n) return null
              return <span key={k} className={v.cls}>● {v.label}: {n}</span>
            })}
          </div>
        </div>
        <button onClick={onAddTask} className="btn-primary">
          <Plus className="w-4 h-4" /> Добавить задачу
        </button>
      </div>
      <div className="card overflow-hidden">
        {tasks.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Circle className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p>Задачи ещё не созданы</p>
            <button onClick={onAddTask} className="btn-primary mt-3 mx-auto">
              <Plus className="w-4 h-4" /> Создать первую задачу
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="table-th">Задача</th>
                  <th className="table-th">Исполнитель</th>
                  <th className="table-th">Статус</th>
                  <th className="table-th">Прогресс</th>
                  <th className="table-th">Период</th>
                  <th className="table-th w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {tasks.map(task => {
                  const s = TASK_STATUS[task.status]
                  const Icon = s.icon
                  return (
                    <tr key={task.id} className="hover:bg-gray-50 group">
                      <td className="table-td">
                        <div>
                          <p className="font-medium text-gray-800">{task.name}</p>
                          {task.description && <p className="text-xs text-gray-400 mt-0.5 truncate max-w-[180px]">{task.description}</p>}
                        </div>
                      </td>
                      <td className="table-td">
                        {task.assignee ? (
                          <div className="flex items-center gap-1.5">
                            <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                              <span className="text-white text-xs font-bold">{task.assignee.name.charAt(0)}</span>
                            </div>
                            <span className="text-xs text-gray-700 truncate max-w-[100px]">{task.assignee.name}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">— не назначен</span>
                        )}
                      </td>
                      <td className="table-td">
                        <select
                          value={task.status}
                          onChange={e => onStatusChange(task.id, e.target.value)}
                          className={`text-xs border rounded px-1.5 py-1 bg-white font-medium
                            ${ task.status === 'DONE' ? 'border-emerald-200 text-emerald-700 bg-emerald-50' :
                               task.status === 'IN_PROGRESS' ? 'border-blue-200 text-blue-700 bg-blue-50' :
                               task.status === 'BLOCKED' ? 'border-red-200 text-red-700 bg-red-50' :
                               'border-gray-200 text-gray-600' }`}
                        >
                          {Object.entries(TASK_STATUS).map(([v, { label }]) => (
                            <option key={v} value={v}>{label}</option>
                          ))}
                        </select>
                      </td>
                      <td className="table-td">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-gray-100 rounded-full h-1.5">
                            <div className="bg-blue-500 h-1.5 rounded-full transition-all" style={{ width: `${task.progress || 0}%` }}></div>
                          </div>
                          <span className="text-xs text-gray-400 w-8">{task.progress || 0}%</span>
                        </div>
                      </td>
                      <td className="table-td text-xs text-gray-500 whitespace-nowrap">
                        {task.plannedStart ? format(new Date(task.plannedStart), 'dd.MM.yy') : '—'}
                        {task.plannedStart && task.plannedEnd && ' — '}
                        {task.plannedEnd ? format(new Date(task.plannedEnd), 'dd.MM.yy') : ''}
                      </td>
                      <td className="table-td">
                        <button
                          onClick={() => onDelete(task.id, task.name)}
                          className="p-1.5 rounded hover:bg-red-50 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function TeamTab({ members, allUsers, managerId, foremanId, onAdd, onRemove }) {
  const [showAdd, setShowAdd] = useState(false)
  const [selectedUser, setSelectedUser] = useState('')

  const existingIds = new Set([
    ...members.map(m => m.id),
    managerId, foremanId
  ].filter(Boolean))

  const available = allUsers.filter(u => !existingIds.has(u.id))

  const manager = allUsers.find(u => u.id === managerId)
  const foreman = allUsers.find(u => u.id === foremanId)

  const handleAdd = () => {
    if (!selectedUser) return
    onAdd(selectedUser)
    setSelectedUser('')
    setShowAdd(false)
  }

  const RoleCard = ({ user, role, fixed }) => (
    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center flex-shrink-0">
        <span className="text-white font-bold">{user.name.charAt(0)}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm text-gray-800 truncate">{user.name}</p>
        <p className="text-xs text-gray-400">{role} · {ROLE_LABELS[user.role]}</p>
      </div>
      {!fixed && (
        <button onClick={() => onRemove(user.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-gray-300 hover:text-red-500 transition-colors">
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  )

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <p className="font-medium text-gray-800">Команда проекта</p>
          <p className="text-sm text-gray-500">{members.length + (manager ? 1 : 0) + (foreman ? 1 : 0)} человек</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="btn-primary">
          <UserPlus className="w-4 h-4" /> Добавить в команду
        </button>
      </div>

      {showAdd && (
        <div className="card p-4 flex gap-3 items-end bg-blue-50 border border-blue-200">
          <div className="flex-1">
            <label className="label">Выберите сотрудника</label>
            <select value={selectedUser} onChange={e => setSelectedUser(e.target.value)} className="input">
              <option value="">— выберите —</option>
              {available.map(u => (
                <option key={u.id} value={u.id}>{u.name} ({ROLE_LABELS[u.role]})</option>
              ))}
            </select>
          </div>
          <button onClick={handleAdd} disabled={!selectedUser} className="btn-primary">
            <Plus className="w-4 h-4" /> Добавить
          </button>
          <button onClick={() => setShowAdd(false)} className="btn-secondary">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {available.length === 0 && !showAdd && members.length === 0 && (
        <div className="card text-center py-10 text-gray-400">
          <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p>Все сотрудники уже в команде</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {manager && <RoleCard user={manager} role="Менеджер проекта" fixed />}
        {foreman && <RoleCard user={foreman} role="Прораб" fixed />}
        {members.map(m => (
          <RoleCard key={m.id} user={m} role={ROLE_LABELS[m.role]} fixed={false} />
        ))}
      </div>
    </div>
  )
}

function ReportsTab({ reports, projectId, onAdd }) {
  const [showModal, setShowModal] = useState(false)

  const handleAdd = async (data) => {
    const res = await api.post(`/projects/${projectId}/reports`, data)
    onAdd(res.data)
    setShowModal(false)
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{reports.length} записей</p>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Добавить запись
        </button>
      </div>
      {reports.length === 0 ? (
        <div className="card text-center py-12 text-gray-400"><p>Журнал работ пуст</p></div>
      ) : (
        <div className="space-y-3">
          {reports.map(r => (
            <div key={r.id} className="card p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-medium text-gray-800 text-sm">{r.description}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {format(new Date(r.date), 'd MMMM yyyy', { locale: ru })} · {r.user?.name}
                    {r.weather && ` · ${r.weather}`}
                  </p>
                </div>
                {r.photos?.length > 0 && (
                  <span className="badge bg-gray-100 text-gray-600">{r.photos.length} фото</span>
                )}
              </div>
              {r.timeEntries?.length > 0 && (
                <div className="mt-2 pt-2 border-t border-gray-100">
                  <p className="text-xs text-gray-500 mb-1">Табель:</p>
                  {r.timeEntries.map(te => (
                    <div key={te.id} className="flex gap-3 text-xs text-gray-600">
                      <span className="font-medium">{te.user?.name}</span>
                      <span>{te.hoursWorked}ч</span>
                      {te.workType && <span>{te.workType}</span>}
                      {te.totalPay && <span className="text-emerald-600">{fmt(te.totalPay)}</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {showModal && <ReportModal onClose={() => setShowModal(false)} onSubmit={handleAdd} />}
    </div>
  )
}

function PurchasesTab({ purchases }) {
  const STATUS = {
    DRAFT: { label: 'Черновик', cls: 'bg-gray-100 text-gray-600' },
    PENDING: { label: 'На согласовании', cls: 'bg-amber-100 text-amber-700' },
    APPROVED: { label: 'Одобрено', cls: 'bg-blue-100 text-blue-700' },
    DELIVERED: { label: 'Доставлено', cls: 'bg-emerald-100 text-emerald-700' },
    CANCELLED: { label: 'Отменено', cls: 'bg-red-100 text-red-700' }
  }
  return (
    <div className="card overflow-hidden">
      {purchases.length === 0 ? (
        <div className="text-center py-12 text-gray-400"><p>Заявок на закупку нет</p></div>
      ) : (
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="table-th">№</th>
              <th className="table-th">Поставщик</th>
              <th className="table-th">Статус</th>
              <th className="table-th">Сумма</th>
              <th className="table-th">Позиций</th>
              <th className="table-th">Дата</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {purchases.map((p, i) => {
              const s = STATUS[p.status]
              return (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="table-td font-mono text-xs text-gray-400">#{(i + 1).toString().padStart(4, '0')}</td>
                  <td className="table-td">{p.supplier?.name || '—'}</td>
                  <td className="table-td"><span className={`badge ${s.cls}`}>{s.label}</span></td>
                  <td className="table-td font-mono text-xs font-medium">{fmt(p.totalAmount)}</td>
                  <td className="table-td">{p.items?.length || 0} позиций</td>
                  <td className="table-td text-xs text-gray-500">{format(new Date(p.createdAt), 'dd.MM.yyyy')}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}

function DocumentsTab({ documents, projectId, onAdd }) {
  const [uploading, setUploading] = useState(false)
  const CAT = { drawing: 'Чертёж', estimate: 'Смета', contract: 'Договор', act: 'Акт (КС-2/КС-3)', other: 'Прочее' }

  const handleUpload = async e => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('name', file.name)
    try {
      const res = await api.post(`/projects/${projectId}/documents`, fd)
      onAdd(res.data)
    } finally { setUploading(false) }
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{documents.length} документов</p>
        <label className={`btn-primary cursor-pointer ${uploading ? 'opacity-60' : ''}`}>
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Загрузить
          <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
        </label>
      </div>
      {documents.length === 0 ? (
        <div className="card text-center py-12 text-gray-400"><p>Документов нет</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {documents.map(d => (
            <a key={d.id} href={`http://localhost:5000${d.url}`} target="_blank" rel="noreferrer"
              className="card p-4 hover:shadow-md transition-shadow flex items-start gap-3">
              <FileText className="w-8 h-8 text-blue-500 flex-shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="font-medium text-sm text-gray-800 truncate">{d.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {CAT[d.category] || d.category || 'Прочее'} · v{d.version} · {d.uploader?.name}
                </p>
                <p className="text-xs text-gray-400">{format(new Date(d.createdAt), 'd MMM yyyy', { locale: ru })}</p>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}

function TaskModal({ users, onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: '', description: '', plannedStart: '', plannedEnd: '',
    assigneeId: '', progress: 0, order: 0
  })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const handle = async e => {
    e.preventDefault(); setSaving(true)
    try { await onSubmit(form) } finally { setSaving(false) }
  }
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="font-semibold text-gray-900">Новая задача</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handle} className="p-5 space-y-4">
          <div>
            <label className="label">Название задачи *</label>
            <input required value={form.name} onChange={e => set('name', e.target.value)} className="input" placeholder="Монолитные работы — 2 этаж" />
          </div>
          <div>
            <label className="label">Описание</label>
            <textarea rows={2} value={form.description} onChange={e => set('description', e.target.value)} className="input resize-none" placeholder="Подробности, требования..." />
          </div>
          <div>
            <label className="label">Исполнитель</label>
            <select value={form.assigneeId} onChange={e => set('assigneeId', e.target.value)} className="input">
              <option value="">— не назначен —</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>
                  {u.name} ({ROLE_LABELS[u.role] || u.role})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Плановое начало</label>
              <input type="date" value={form.plannedStart} onChange={e => set('plannedStart', e.target.value)} className="input" />
            </div>
            <div>
              <label className="label">Плановое окончание</label>
              <input type="date" value={form.plannedEnd} onChange={e => set('plannedEnd', e.target.value)} className="input" />
            </div>
          </div>
          <div>
            <label className="label">Начальный прогресс: {form.progress}%</label>
            <input type="range" min="0" max="100" step="5"
              value={form.progress} onChange={e => set('progress', Number(e.target.value))}
              className="w-full h-2 accent-blue-600" />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Отмена</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />} Создать задачу
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ReportModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({ description: '', weather: '', date: format(new Date(), 'yyyy-MM-dd') })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const handle = async e => {
    e.preventDefault(); setSaving(true)
    try { await onSubmit(form) } finally { setSaving(false) }
  }
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="font-semibold">Запись в журнал</h2>
          <button onClick={onClose}><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handle} className="p-5 space-y-4">
          <div>
            <label className="label">Дата</label>
            <input type="date" value={form.date} onChange={e => set('date', e.target.value)} className="input" />
          </div>
          <div>
            <label className="label">Описание работ *</label>
            <textarea required rows={4} value={form.description} onChange={e => set('description', e.target.value)} className="input resize-none" placeholder="Выполнены работы по заливке фундамента..." />
          </div>
          <div>
            <label className="label">Погода</label>
            <input value={form.weather} onChange={e => set('weather', e.target.value)} className="input" placeholder="Ясно, +15°C" />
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

function ProjectEditModal({ project: p, users, onClose, onSubmit }) {
  const toDate = v => v ? (typeof v === 'string' ? v.slice(0, 10) : '') : ''
  const [form, setForm] = useState({
    name: p.name || '',
    address: p.address || '',
    clientName: p.clientName || '',
    clientPhone: p.clientPhone || '',
    clientEmail: p.clientEmail || '',
    startDate: toDate(p.startDate),
    endDate: toDate(p.endDate),
    budget: p.budget || '',
    actualCost: p.actualCost || '',
    status: p.status || 'ACTIVE',
    managerId: p.managerId || '',
    foremanId: p.foremanId || '',
    description: p.description || ''
  })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handle = async e => {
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
          <h2 className="font-semibold text-gray-900 text-lg">Редактировать проект</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handle} className="p-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Название объекта *</label>
              <input required value={form.name} onChange={e => set('name', e.target.value)} className="input" />
            </div>
            <div className="col-span-2">
              <label className="label">Адрес *</label>
              <input required value={form.address} onChange={e => set('address', e.target.value)} className="input" />
            </div>

            <div className="col-span-2 border-t pt-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Заказчик</p>
            </div>
            <div>
              <label className="label">Организация / ФИО *</label>
              <input required value={form.clientName} onChange={e => set('clientName', e.target.value)} className="input" />
            </div>
            <div>
              <label className="label">Телефон заказчика</label>
              <input value={form.clientPhone} onChange={e => set('clientPhone', e.target.value)} className="input" placeholder="+7 495 000-00-00" />
            </div>
            <div className="col-span-2">
              <label className="label">Email заказчика</label>
              <input type="email" value={form.clientEmail} onChange={e => set('clientEmail', e.target.value)} className="input" />
            </div>

            <div className="col-span-2 border-t pt-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Сроки и финансы</p>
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
              <input type="number" min="0" value={form.budget} onChange={e => set('budget', e.target.value)} className="input" />
            </div>
            <div>
              <label className="label">Фактические затраты (₽)</label>
              <input type="number" min="0" value={form.actualCost} onChange={e => set('actualCost', e.target.value)} className="input" />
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
              <label className="label">Описание</label>
              <textarea rows={3} value={form.description} onChange={e => set('description', e.target.value)} className="input resize-none" />
            </div>
          </div>
          <div className="flex gap-3 pt-5 mt-2 border-t">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Отмена</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />} Сохранить изменения
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
