const TOKEN_KEY = 'visor_jwt'
const LAST_ACTIVITY_KEY = 'visor_last_activity'

// Cierre por inactividad (pedido del owner): si pasan 12h sin actividad
// registrada, la sesión se invalida aunque el JWT en sí siga vigente
// (jwt_expire_days=7 sigue siendo el tope duro del lado del backend).
const INACTIVIDAD_LIMITE_MS = 12 * 60 * 60 * 1000

// Bypass temporal (2026-08-26) -- reactivado el mismo día a pedido del owner.
// No se borra nada del flujo de login.
const LOGIN_DESHABILITADO_TEMPORALMENTE = false

// DEMO: localStorage (en producción es sessionStorage) para que un link directo
// a cualquier vista funcione sin volver a pasar por el login. Envuelto en
// try/catch: en modo privado o con storage bloqueado la demo sigue en memoria.
const memoria = new Map<string, string>()
const storage = {
  getItem(k: string): string | null {
    try {
      return localStorage.getItem(k)
    } catch {
      return memoria.get(k) ?? null
    }
  },
  setItem(k: string, v: string) {
    try {
      localStorage.setItem(k, v)
    } catch {
      memoria.set(k, v)
    }
  },
  removeItem(k: string) {
    try {
      localStorage.removeItem(k)
    } catch {
      memoria.delete(k)
    }
  },
}
export function getToken(): string | null {
  return storage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  storage.setItem(TOKEN_KEY, token)
  touchActivity()
}

export function clearToken(): void {
  storage.removeItem(TOKEN_KEY)
  storage.removeItem(LAST_ACTIVITY_KEY)
}

// Llamar en cada acción real del usuario (login, cualquier request al API) para
// mantener la sesión viva. Ver lib/api.ts.
export function touchActivity(): void {
  storage.setItem(LAST_ACTIVITY_KEY, String(Date.now()))
}

function inactivoDemasiado(): boolean {
  const ultima = storage.getItem(LAST_ACTIVITY_KEY)
  if (!ultima) return false
  return Date.now() - Number(ultima) > INACTIVIDAD_LIMITE_MS
}

export function isAuthenticated(): boolean {
  if (LOGIN_DESHABILITADO_TEMPORALMENTE) return true
  if (getToken() === null) return false
  if (inactivoDemasiado()) {
    clearToken()
    return false
  }
  return true
}
