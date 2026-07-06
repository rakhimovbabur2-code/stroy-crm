import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { HardHat, Eye, EyeOff, Loader2, LogIn, UserPlus, AlertCircle } from 'lucide-react'
import api from '../api/axios'

const VITE_API_URL = import.meta.env.VITE_API_URL
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'false' ? false : true
const BACKEND_READY = !USE_MOCK && !!VITE_API_URL

function GoogleButton({ label }) {
  const handleGoogle = () => {
    if (!BACKEND_READY) {
      alert(
        'Google OAuth недоступен в демо-режиме.\n\n' +
        'Для работы через Google нужно:\n' +
        '1. Развернуть бэкенд (сервер на Node.js)\n' +
        '2. Добавить GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET\n' +
        '3. Задать переменную VITE_API_URL в настройках Vercel\n' +
        '4. Задать VITE_USE_MOCK=false в настройках Vercel\n\n' +
        'Сейчас используйте вход по email/паролю.'
      )
      return
    }
    window.location.href = `${VITE_API_URL}/auth/google`
  }
  return (
    <button
      type="button"
      onClick={handleGoogle}
      className="w-full flex items-center justify-center gap-3 border border-gray-300 hover:border-gray-400 hover:bg-gray-50 text-gray-700 font-medium py-2.5 rounded-lg transition-colors"
    >
      <svg className="w-5 h-5" viewBox="0 0 24 24">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
      </svg>
      {label}
    </button>
  )
}

const ROLE_OPTIONS = [
  { value: 'ADMIN', label: 'Администратор' },
  { value: 'MANAGER', label: 'Менеджер' },
  { value: 'FOREMAN', label: 'Прораб' },
  { value: 'WORKER', label: 'Рабочий' },
]

export default function LoginPage() {
  const [tab, setTab] = useState('login')
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { login, setUserFromOAuth } = useAuth()
  const googleError = searchParams.get('error') === 'google'

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4 shadow-lg">
            <HardHat className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">СтройCRM</h1>
          <p className="text-slate-400 mt-1">Система управления строительством</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="flex border-b border-gray-100">
            <button
              onClick={() => setTab('login')}
              className={`flex-1 py-3.5 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                tab === 'login' ? 'bg-white text-blue-600 border-b-2 border-blue-600' : 'bg-gray-50 text-gray-500 hover:text-gray-700'
              }`}
            >
              <LogIn className="w-4 h-4" /> Войти
            </button>
            <button
              onClick={() => setTab('register')}
              className={`flex-1 py-3.5 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                tab === 'register' ? 'bg-white text-blue-600 border-b-2 border-blue-600' : 'bg-gray-50 text-gray-500 hover:text-gray-700'
              }`}
            >
              <UserPlus className="w-4 h-4" /> Регистрация
            </button>
          </div>

          <div className="p-8">
            {googleError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                Ошибка входа через Google. Попробуйте другой способ.
              </div>
            )}
            {tab === 'login' ? (
              <LoginForm login={login} navigate={navigate} />
            ) : (
              <RegisterForm setUser={setUserFromOAuth} navigate={navigate} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function LoginForm({ login, navigate }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const doLogin = async (e, p) => {
    setLoading(true)
    setError('')
    try {
      await login(e, p)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Неверный email или пароль')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async e => { e.preventDefault(); await doLogin(email, password) }

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold text-gray-800">Вход в систему</h2>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input" placeholder="admin@crm.ru" required />
        </div>
        <div>
          <label className="label">Пароль</label>
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="input pr-10"
              placeholder="••••••••"
              required
            />
            <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2">
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {loading ? 'Вход...' : 'Войти'}
        </button>
      </form>

      <div className="flex items-center gap-3 py-1">
        <div className="flex-1 h-px bg-gray-200"></div>
        <span className="text-xs text-gray-400">или</span>
        <div className="flex-1 h-px bg-gray-200"></div>
      </div>
      <GoogleButton label="Войти через Google" />

      <div className="pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-400 font-medium mb-2">Тестовые аккаунты — клик для входа:</p>
        <div className="space-y-1 text-xs">
          {[
            ['admin@crm.ru',   'admin123',   'Администратор'],
            ['manager@crm.ru', 'manager123', 'Менеджер'],
            ['foreman@crm.ru', 'foreman123', 'Прораб'],
          ].map(([e, p, role]) => (
            <button
              key={e}
              type="button"
              disabled={loading}
              onClick={() => doLogin(e, p)}
              className="w-full flex items-center justify-between bg-gray-50 hover:bg-blue-50 hover:text-blue-700 px-3 py-2 rounded-lg transition-colors text-gray-600 disabled:opacity-50"
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">{role.charAt(0)}</div>
                <div className="text-left">
                  <p className="font-medium text-xs">{role}</p>
                  <p className="text-gray-400">{e}</p>
                </div>
              </div>
              <span className="font-mono text-gray-400">{p}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function RegisterForm({ setUser, navigate }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'WORKER' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async e => {
    e.preventDefault()
    if (form.password.length < 6) { setError('Пароль должен быть не менее 6 символов'); return }
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/auth/register', form)
      const { user, token } = res.data
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      setUser(user)
      setSuccess(`Добро пожаловать, ${user.name}! Входим...`)
      setTimeout(() => navigate('/dashboard', { replace: true }), 800)
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка регистрации. Попробуйте снова.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold text-gray-800">Регистрация</h2>

      {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>}
      {success && <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 text-sm">{success}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">ФИО *</label>
          <input required value={form.name} onChange={e => set('name', e.target.value)} className="input" placeholder="Иванов Иван Иванович" />
        </div>
        <div>
          <label className="label">Email *</label>
          <input required type="email" value={form.email} onChange={e => set('email', e.target.value)} className="input" placeholder="ivan@example.com" />
        </div>
        <div>
          <label className="label">Пароль * (мин. 6 символов)</label>
          <div className="relative">
            <input
              required
              type={showPw ? 'text' : 'password'}
              value={form.password}
              onChange={e => set('password', e.target.value)}
              className="input pr-10"
              placeholder="••••••••"
              minLength={6}
            />
            <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Телефон</label>
            <input value={form.phone} onChange={e => set('phone', e.target.value)} className="input" placeholder="+7 900 000-00-00" />
          </div>
          <div>
            <label className="label">Роль</label>
            <select value={form.role} onChange={e => set('role', e.target.value)} className="input">
              {ROLE_OPTIONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
        </div>
        <button type="submit" disabled={loading || !!success} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2">
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {loading ? 'Создание аккаунта...' : 'Зарегистрироваться'}
        </button>
      </form>

      <div className="flex items-center gap-3 py-1">
        <div className="flex-1 h-px bg-gray-200"></div>
        <span className="text-xs text-gray-400">или</span>
        <div className="flex-1 h-px bg-gray-200"></div>
      </div>
      <GoogleButton label="Зарегистрироваться через Google" />
    </div>
  )
}
