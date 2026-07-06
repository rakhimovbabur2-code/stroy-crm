import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import {
  LayoutDashboard, FolderKanban, Users, Warehouse,
  FileText, BarChart3, LogOut, HardHat, Bell,
  AlertTriangle, Clock, CheckCircle2, X, ChevronRight
} from 'lucide-react'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Дашборд' },
  { to: '/projects', icon: FolderKanban, label: 'Проекты' },
  { to: '/workers', icon: Users, label: 'Рабочие' },
  { to: '/warehouse', icon: Warehouse, label: 'Склад и закупки' },
  { to: '/documents', icon: FileText, label: 'Документация' },
  { to: '/analytics', icon: BarChart3, label: 'Аналитика' },
]

const roleLabels = { ADMIN: 'Администратор', MANAGER: 'Менеджер', FOREMAN: 'Прораб', WORKER: 'Рабочий' }

function NotificationPanel({ onClose }) {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/projects').then(res => {
      const projects = res.data || []
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const in3days = new Date(today); in3days.setDate(today.getDate() + 3)

      const items = []
      projects.forEach(proj => {
        (proj.tasks || []).forEach(task => {
          if (task.status === 'DONE') return
          if (task.status === 'BLOCKED') {
            items.push({ type: 'blocked', task, project: proj })
          } else if (task.plannedEnd) {
            const end = new Date(task.plannedEnd)
            end.setHours(0, 0, 0, 0)
            if (end < today) {
              items.push({ type: 'overdue', task, project: proj, daysLate: Math.ceil((today - end) / 86400000) })
            } else if (end <= in3days) {
              items.push({ type: 'soon', task, project: proj, daysLeft: Math.ceil((end - today) / 86400000) })
            }
          }
        })
      })
      setNotifications(items.sort((a, b) => {
        const order = { overdue: 0, blocked: 1, soon: 2 }
        return order[a.type] - order[b.type]
      }))
    }).finally(() => setLoading(false))
  }, [])

  const typeConfig = {
    overdue: { icon: AlertTriangle, cls: 'text-red-500 bg-red-50', label: 'Просрочена' },
    blocked:  { icon: X,              cls: 'text-orange-500 bg-orange-50', label: 'Заблокирована' },
    soon:     { icon: Clock,           cls: 'text-amber-500 bg-amber-50', label: 'Скоро дедлайн' },
  }

  return (
    <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
        <div>
          <p className="font-semibold text-gray-800">Уведомления о задачах</p>
          {!loading && <p className="text-xs text-gray-400 mt-0.5">{notifications.length} активных</p>}
        </div>
        <button onClick={onClose} className="p-1.5 hover:bg-gray-200 rounded-lg text-gray-400 hover:text-gray-600">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-10">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-emerald-400" />
            <p className="font-medium text-gray-600">Всё в порядке!</p>
            <p className="text-sm mt-0.5">Просроченных задач нет</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {notifications.map((n, i) => {
              const cfg = typeConfig[n.type]
              const Icon = cfg.icon
              return (
                <Link
                  key={i}
                  to={`/projects/${n.project.id}`}
                  onClick={onClose}
                  className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${cfg.cls}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{n.task.name}</p>
                    <p className="text-xs text-gray-400 truncate">{n.project.name}</p>
                    <p className={`text-xs font-medium mt-0.5 ${
                      n.type === 'overdue' ? 'text-red-600' :
                      n.type === 'blocked' ? 'text-orange-600' : 'text-amber-600'
                    }`}>
                      {n.type === 'overdue' && `Просрочена на ${n.daysLate} дн.`}
                      {n.type === 'blocked' && 'Задача заблокирована'}
                      {n.type === 'soon' && `Дедлайн через ${n.daysLeft} дн.`}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0 mt-1" />
                </Link>
              )
            })}
          </div>
        )}
      </div>
      {notifications.length > 0 && (
        <div className="px-4 py-2 border-t bg-gray-50 text-center">
          <p className="text-xs text-gray-400">
            {notifications.filter(n => n.type === 'overdue').length} просроченных ·{' '}
            {notifications.filter(n => n.type === 'blocked').length} заблокированных ·{' '}
            {notifications.filter(n => n.type === 'soon').length} скоро
          </p>
        </div>
      )}
    </div>
  )
}

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [showNotif, setShowNotif] = useState(false)
  const [notifCount, setNotifCount] = useState(0)
  const bellRef = useRef(null)

  useEffect(() => {
    api.get('/projects').then(res => {
      const today = new Date(); today.setHours(0, 0, 0, 0)
      const in3days = new Date(today); in3days.setDate(today.getDate() + 3)
      let count = 0
      ;(res.data || []).forEach(proj => {
        (proj.tasks || []).forEach(task => {
          if (task.status === 'DONE') return
          if (task.status === 'BLOCKED') { count++; return }
          if (task.plannedEnd) {
            const end = new Date(task.plannedEnd); end.setHours(0, 0, 0, 0)
            if (end <= in3days) count++
          }
        })
      })
      setNotifCount(count)
    }).catch(() => {})
  }, [])

  useEffect(() => {
    const handler = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) setShowNotif(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <aside className="w-64 bg-slate-900 flex flex-col flex-shrink-0">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-700">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <HardHat className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-none">СтройCRM</p>
            <p className="text-slate-400 text-xs mt-0.5">Управление стройкой</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-slate-700">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-bold">{user?.name?.charAt(0)?.toUpperCase()}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-white text-xs font-medium truncate">{user?.name}</p>
              <p className="text-slate-400 text-xs truncate">{roleLabels[user?.role] || user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg text-sm transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Выйти
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <span className="text-gray-800 font-medium">СтройCRM</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative" ref={bellRef}>
              <button
                onClick={() => setShowNotif(v => !v)}
                className={`relative p-2 rounded-lg transition-colors ${showNotif ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
              >
                <Bell className="w-5 h-5" />
                {notifCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                    {notifCount > 99 ? '99+' : notifCount}
                  </span>
                )}
              </button>
              {showNotif && <NotificationPanel onClose={() => setShowNotif(false)} />}
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">{user?.name?.charAt(0)?.toUpperCase()}</span>
              </div>
              <span className="text-sm font-medium text-gray-700">{user?.name}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
