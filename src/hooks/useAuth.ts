import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { clearToken, isAuthenticated, setToken } from '../lib/auth'

export function useAuth() {
  const navigate = useNavigate()

  // DEMO: no credentials. Production uses a two-password login backed by a JWT.
  async function enterDemo(): Promise<boolean> {
    try {
      const { access_token } = await api.auth.login('demo', 'demo')
      setToken(access_token)
      return true
    } catch {
      return false
    }
  }

  function logout() {
    clearToken()
    navigate('/login')
  }

  return { enterDemo, logout, isAuthenticated: isAuthenticated() }
}
