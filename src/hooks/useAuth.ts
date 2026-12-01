import { useNavigate } from 'react-router-dom'
import { api, ApiError } from '../lib/api'
import { clearToken, isAuthenticated, setToken } from '../lib/auth'

export function useAuth() {
  const navigate = useNavigate()

  async function login(
    password: string,
    password2: string,
  ): Promise<{ ok: true } | { ok: false; message: string }> {
    try {
      const { access_token } = await api.auth.login(password, password2)
      setToken(access_token)
      return { ok: true }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        return { ok: false, message: 'Contraseña incorrecta' }
      }
      return { ok: false, message: 'Error de conexión, intenta de nuevo' }
    }
  }

  function logout() {
    clearToken()
    navigate('/login')
  }

  return { login, logout, isAuthenticated: isAuthenticated() }
}
