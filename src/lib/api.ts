import { clearToken, getToken, isAuthenticated, touchActivity } from './auth'
import type { FunnelResponse, InicioResponse } from '../types/funnel'
import type { RiesgosResponse } from '../types/riesgo'
import type { PrestamoDetalle } from '../types/prestamo'
import type { StatsResponse } from '../types/stats'
import { mockFetch } from '../demo/mockServer'

// DEMO: en vez de llamar a FastAPI, las requests las resuelve un backend
// simulado en el navegador (src/demo/) con las mismas rutas y reglas.

export class ApiError extends Error {
  status: number
  code: string
  details: unknown

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  // Cierre por inactividad (12h): un endpoint protegido con sesión vencida por
  // inactividad se corta acá mismo, sin esperar a que el backend responda --
  // el JWT en sí puede seguir siendo válido por más tiempo (jwt_expire_days).
  if (path !== '/auth/login' && !isAuthenticated()) {
    clearToken()
    window.location.href = '/login'
    throw new ApiError(401, 'authentication_error', 'Session closed due to inactivity')
  }

  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
    touchActivity()
  }

  const response = await mockFetch(path, options.method ?? 'GET', options.body)

  if (response.status === 401) {
    clearToken()
    window.location.href = '/login'
    throw new ApiError(401, 'authentication_error', 'Session expired')
  }

  if (response.status >= 400) {
    const body = response.body as { error?: { code?: string; message?: string; details?: unknown }; detail?: unknown } | null
    const error = (body?.error ?? body?.detail) as { code?: string; message?: string; details?: unknown } | string | undefined
    const obj = typeof error === 'object' ? error : undefined
    throw new ApiError(
      response.status,
      obj?.code ?? 'unknown_error',
      obj?.message ?? (typeof error === 'string' ? error : 'Unexpected error'),
      obj?.details,
    )
  }

  if (response.status === 204) return undefined as T
  return response.body as T
}

export const api = {
  auth: {
    login: (password: string, password2: string) =>
      request<{ access_token: string; token_type: string; expires_in: number }>(
        '/auth/login',
        { method: 'POST', body: JSON.stringify({ password, password2 }) },
      ),
  },
  inicio: {
    get: () => request<InicioResponse>('/inicio'),
  },
  funnel: {
    get: (etapa: number, params?: { partnerId?: number; search?: string }) => {
      const query = new URLSearchParams()
      if (params?.partnerId) query.set('partner_id', String(params.partnerId))
      if (params?.search) query.set('search', params.search)
      const qs = query.toString()
      return request<FunnelResponse>(`/funnel/${etapa}${qs ? `?${qs}` : ''}`)
    },
  },
  solicitudes: {
    patch: (idSolicitud: number, field: string, value: unknown) =>
      request(`/solicitudes/${idSolicitud}`, {
        method: 'PATCH',
        body: JSON.stringify({ field, value }),
      }),
    detalle: (idSolicitud: number) =>
      request<PrestamoDetalle>(`/solicitudes/${idSolicitud}/detalle`),
    reenviarMensajes: (idSolicitud: number) =>
      request<{ ok: boolean; id_solicitud: number; reenviado_en: string }>(
        `/solicitudes/${idSolicitud}/reenviar-mensajes`,
        { method: 'POST' },
      ),
  },
  prestamos: {
    patch: (loanId: string, field: string, value: unknown, fechaDesembolsoReal?: string) =>
      request(`/prestamos/${loanId}`, {
        method: 'PATCH',
        body: JSON.stringify({ field, value, fecha_desembolso_real: fechaDesembolsoReal }),
      }),
    detalle: (loanId: string) => request<PrestamoDetalle>(`/prestamos/${loanId}/detalle`),
  },
  riesgos: {
    get: (params?: { tipoRiesgo?: string; partnerId?: number; ocultarLegacy?: boolean }) => {
      const query = new URLSearchParams()
      if (params?.tipoRiesgo) query.set('tipo_riesgo', params.tipoRiesgo)
      if (params?.partnerId) query.set('partner_id', String(params.partnerId))
      if (params?.ocultarLegacy) query.set('ocultar_legacy', 'true')
      const qs = query.toString()
      return request<RiesgosResponse>(`/riesgos${qs ? `?${qs}` : ''}`)
    },
  },
  stats: {
    partners: (params?: { desde?: string; hasta?: string; agruparPorAlias?: boolean }) => {
      const query = new URLSearchParams()
      if (params?.desde) query.set('desde', params.desde)
      if (params?.hasta) query.set('hasta', params.hasta)
      if (params?.agruparPorAlias) query.set('agrupar_por_alias', 'true')
      const qs = query.toString()
      return request<StatsResponse>(`/stats/partners${qs ? `?${qs}` : ''}`)
    },
  },
  buscar: (q: string) => request<{ resultados: unknown[] }>(`/buscar?q=${encodeURIComponent(q)}`),
}
