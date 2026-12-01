// Enrutador que reemplaza a `fetch` contra FastAPI. Mismas rutas, mismos
// payloads y mismos códigos de error que el backend real.
import * as e from './engine'

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms))
// Latencia realista de una función serverless + Supabase.
const latencia = (min = 180, max = 520) => espera(min + Math.random() * (max - min))

export interface MockResponse {
  status: number
  body: unknown
}

export async function mockFetch(path: string, method = 'GET', rawBody?: BodyInit | null): Promise<MockResponse> {
  const url = new URL(path, 'http://demo.local')
  const p = url.pathname
  const q = url.searchParams
  const body = typeof rawBody === 'string' ? JSON.parse(rawBody) : {}
  let m: RegExpMatchArray | null

  try {
    if (p === '/auth/login' && method === 'POST') {
      await latencia(500, 800)
      return { status: 200, body: { access_token: `demo.${Date.now()}`, token_type: 'bearer', expires_in: 604800 } }
    }

    if (method === 'GET') await latencia()

    if (p === '/inicio') return ok(e.getInicio())
    if ((m = p.match(/^\/funnel\/(\d+)$/)))
      return ok(e.getFunnel(Number(m[1]), q.get('partner_id') ? Number(q.get('partner_id')) : undefined, q.get('search') ?? undefined))
    if (p === '/riesgos')
      return ok(e.getRiesgos(q.get('tipo_riesgo') ?? undefined, q.get('partner_id') ? Number(q.get('partner_id')) : undefined, q.get('ocultar_legacy') === 'true'))
    if (p === '/stats/partners')
      return ok(e.getStats(q.get('desde') ?? undefined, q.get('hasta') ?? undefined, q.get('agrupar_por_alias') === 'true'))
    if (p === '/buscar') return ok(e.buscar(q.get('q') ?? ''))

    if ((m = p.match(/^\/solicitudes\/(\d+)\/detalle$/))) return ok(e.getDetallePorSolicitud(Number(m[1])))
    if ((m = p.match(/^\/prestamos\/([^/]+)\/detalle$/))) return ok(e.getDetallePorLoan(decodeURIComponent(m[1])))

    if ((m = p.match(/^\/solicitudes\/(\d+)$/)) && method === 'PATCH') {
      // Escritura síncrona a Supabase + Google Sheet (+ webhook de Make si es "Activar").
      await latencia(body.field === 'activar' ? 900 : 450, body.field === 'activar' ? 1400 : 800)
      return ok(e.patchSolicitud(Number(m[1]), body.field, body.value))
    }
    if ((m = p.match(/^\/prestamos\/([^/]+)$/)) && method === 'PATCH') {
      await latencia(450, 800)
      return ok(e.patchPrestamo(decodeURIComponent(m[1]), body.field, body.value, body.fecha_desembolso_real))
    }
    if ((m = p.match(/^\/solicitudes\/(\d+)\/reenviar-mensajes$/)) && method === 'POST') {
      await latencia(900, 1500)
      return ok(e.reenviarMensajes(Number(m[1])))
    }

    return { status: 404, body: { error: { code: 'not_found', message: `Ruta no encontrada: ${p}` } } }
  } catch (err) {
    if (err instanceof e.DemoHttpError) return { status: err.status, body: { error: { code: err.code, message: err.message } } }
    console.error(err)
    return { status: 500, body: { error: { code: 'internal_error', message: 'Error inesperado' } } }
  }
}

function ok(body: unknown): MockResponse {
  return { status: 200, body }
}
