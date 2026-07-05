import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { HardHat, Loader2, AlertCircle } from 'lucide-react'

export default function AuthCallbackPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { setUserFromOAuth } = useAuth()
  const [error, setError] = useState('')

  useEffect(() => {
    const token = searchParams.get('token')
    const userRaw = searchParams.get('user')
    const err = searchParams.get('error')

    if (err) {
      setError('Ошибка входа через Google. Попробуйте снова.')
      setTimeout(() => navigate('/login'), 3000)
      return
    }

    if (token && userRaw) {
      try {
        const user = JSON.parse(decodeURIComponent(userRaw))
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
        setUserFromOAuth(user)
        navigate('/dashboard', { replace: true })
      } catch {
        setError('Ошибка обработки данных. Попробуйте снова.')
        setTimeout(() => navigate('/login'), 3000)
      }
    } else {
      setError('Данные авторизации не получены.')
      setTimeout(() => navigate('/login'), 3000)
    }
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4">
          <HardHat className="w-8 h-8 text-white" />
        </div>
        {error ? (
          <div className="flex items-center gap-2 text-red-400 mt-4">
            <AlertCircle className="w-5 h-5" />
            <p>{error}</p>
          </div>
        ) : (
          <>
            <Loader2 className="w-8 h-8 text-blue-400 animate-spin mx-auto mb-3" />
            <p className="text-white text-lg font-medium">Выполняем вход...</p>
            <p className="text-slate-400 text-sm mt-1">Пожалуйста, подождите</p>
          </>
        )}
      </div>
    </div>
  )
}
