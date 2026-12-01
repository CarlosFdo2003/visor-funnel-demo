// "Backend" en el navegador. Reimplementa, regla por regla, lo que en
// producción hacen las vistas SQL de Supabase (v_etapa_activa, v_riesgos,
// v_stats_partner, v_conteo_etapas) y los servicios de FastAPI
// (funnel_service, prestamo_service, stats_service, write_service).
import type { DemoDb, DesembolsoRow, PrestamoRow, SolicitudRow } from './types'
import { DB_VERSION, generarDb } from './seed'
import { addDays, ahoraTs, diffDays, hoyLocal, iso, parseFecha } from './fechas'

// ---------------- Persistencia (solo en este navegador) ----------------
const STORAGE_KEY = 'visor_demo_db'
let db: DemoDb | null = null

function guardar() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    /* modo privado / storage bloqueado: la demo sigue en memoria */
  }
}

function getDb(): DemoDb {
  if (db) return db
  const hoy = iso(hoyLocal())
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DemoDb
      // Se regenera cada día para que las fechas relativas sigan coherentes.
      if (parsed.version === DB_VERSION && parsed.generado_el === hoy) db = parsed
    }
  } catch {
    /* ignorar: se regenera */
  }
  if (!db) {
    db = generarDb(hoyLocal())
    guardar()
  }
  return db
}

export function reiniciarDemo() {
  db = generarDb(hoyLocal())
  guardar()
}

// ---------------- Constantes de negocio ----------------
export const ETAPA_ETIQUETAS: Record<number, string> = {
  0: 'Fuera del funnel',
  1: 'Aprobación',
  2: 'Firma contrato',
  3: 'Certificado',
  4: 'Data máquina',
  5: 'Firma GM',
  6: 'Activación',
  7: 'Desembolso',
  8: 'Cobranza',
}

// En producción son personas; en la demo se muestran como áreas.
export const ETAPA_RESPONSABLES: Record<number, string> = {
  1: 'Riesgo de crédito',
  2: 'Cliente / Partner',
  3: 'Backoffice',
  4: 'Operaciones',
  5: 'Operaciones',
  6: 'Activaciones',
  7: 'Tesorería',
  8: 'Cobranza',
}

const APROBADOS = ['Aprobado - En Firma', 'Aprobado - Firmado', 'Aprobado - Pagado', 'Aprobado - Activo']
const ID_LEGACY_MAX = 35

const SOLICITUDES_EDITABLES: Record<string, unknown[] | null> = {
  estado_aprobacion: ['Pendiente de autorización', 'Aprobado - Activo', 'Aprobado - En Firma', 'Aprobado - Firmado', 'Rechazado'],
  tiene_gm: [true, false],
  activar: ['Pendiente', 'Activado'],
  proceso_activo: [true, false],
  maquina_tipo_bien: null,
  maquina_referencia: null,
  maquina_serie: null,
  maquina_valor: null,
}

export class DemoHttpError extends Error {
  status: number
  code: string
  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

// ---------------- Helpers de "joins" ----------------
const desembolsoDe = (loanId: string | null) =>
  loanId ? getDb().desembolsos.find((d) => d.loan_id === loanId) ?? null : null
const prestamoDe = (loanId: string | null) =>
  loanId ? getDb().prestamos.find((p) => p.loan_id === loanId) ?? null : null

function maquinaIncompleta(s: SolicitudRow) {
  return s.maquina_tipo_bien == null || s.maquina_referencia == null || s.maquina_serie == null || s.maquina_valor == null
}

// ---------------- v_etapa_activa ----------------
export function etapaActiva(s: SolicitudRow): number {
  const d = desembolsoDe(s.loan_id)
  if (s.estado_aprobacion === 'Rechazado') return 0
  if (s.proceso_activo === false) return 0
  if (s.loan_id != null) {
    if (d?.estado_desembolso === 'Desembolsado') return 8
    if (s.id_solicitud <= ID_LEGACY_MAX) return 7
    if (s.tiene_gm && maquinaIncompleta(s)) return 4
    if (s.tiene_gm && s.gm_firmada_url == null) return 5
    return 7
  }
  if (s.estado_aprobacion == null || !APROBADOS.includes(s.estado_aprobacion)) return 1
  if (s.url_contrato_firmado == null) return 2
  if (s.estado_certificado !== 'Completado') return 3
  if (s.tiene_gm && maquinaIncompleta(s)) return 4
  if (s.tiene_gm && s.gm_firmada_url == null) return 5
  return 6
}

function vistaEtapa(s: SolicitudRow) {
  const d = desembolsoDe(s.loan_id)
  const p = prestamoDe(s.loan_id)
  return {
    ...s,
    estado_desembolso: d?.estado_desembolso ?? null,
    fecha_desembolso_aprox: d?.fecha_desembolso_aprox ?? null,
    fecha_desembolso_real: d?.fecha_desembolso_real ?? null,
    estado_cobranza: p?.estado_cobranza ?? null,
    dias_mora: p?.dias_mora ?? null,
    saldo_mora: p?.saldo_mora ?? null,
    etapa_num: etapaActiva(s),
  }
}

// ---------------- funnel_service ----------------
function camposEtapa(etapa: number, r: ReturnType<typeof vistaEtapa>): Record<string, unknown> {
  const maquina = {
    maquina_tipo_bien: r.maquina_tipo_bien,
    maquina_referencia: r.maquina_referencia,
    maquina_serie: r.maquina_serie,
    maquina_valor: r.maquina_valor,
  }
  switch (etapa) {
    case 1:
      return { estado_aprobacion: r.estado_aprobacion }
    case 2:
      return { url_firma_contrato: r.url_firma_contrato }
    case 3:
      return { estado_certificado: r.estado_certificado }
    case 4:
      return maquina
    case 5:
      return { enlace_gm: r.enlace_gm }
    case 6:
      return {
        estado_certificado: r.estado_certificado,
        tiene_gm: r.tiene_gm,
        gm_firmada_url: r.gm_firmada_url,
        ...maquina,
        entrega_marcada_at: r.entrega_marcada_at,
        acta_entrega_url: r.acta_entrega_url,
        foto_maquina_url: r.foto_maquina_url,
        foto_local_url: r.foto_local_url,
        confirmacion_cliente: r.confirmacion_cliente,
      }
    case 7:
      return { fecha_desembolso_aprox: r.fecha_desembolso_aprox }
    case 8:
      return { estado_cobranza: r.estado_cobranza, dias_mora: r.dias_mora, saldo_mora: r.saldo_mora }
    default:
      return {}
  }
}

const ACCIONES: Record<number, string[]> = {
  1: ['editar_estado_aprobacion', 'marcar_desistio'],
  2: ['marcar_desistio', 'ver_link_firma_contrato'],
  3: ['marcar_desistio'],
  4: ['editar_data_maquina', 'marcar_desistio', 'ver_detalle'],
  5: ['marcar_desistio', 'ver_link_gm', 'ver_detalle'],
  6: ['marcar_desistio', 'activar', 'reenviar_mensajes'],
  7: ['marcar_desistio', 'marcar_desembolsado', 'ver_detalle'],
  8: ['ver_detalle'],
}

function coincideBusqueda(r: { nombre_razon_social: string; numero_documento: string; loan_id: string | null; id_solicitud: number }, q: string) {
  const t = q.trim().toLowerCase()
  if (!t) return true
  const texto = [r.nombre_razon_social, r.numero_documento, r.loan_id ?? ''].some((v) => v.toLowerCase().includes(t))
  return texto || (/^\d+$/.test(t) && r.id_solicitud === Number(t))
}

export function getFunnel(etapa: number, partnerId?: number, search?: string) {
  if (!(etapa >= 1 && etapa <= 8)) throw new DemoHttpError(422, 'invalid_etapa', 'etapa_num debe estar entre 1 y 8')
  const rows = getDb()
    .solicitudes.map(vistaEtapa)
    .filter((r) => r.etapa_num === etapa)
    .filter((r) => partnerId == null || r.partner_id === partnerId)
    .filter((r) => !search || coincideBusqueda(r, search))
  return {
    etapa_num: etapa,
    etiqueta: ETAPA_ETIQUETAS[etapa],
    responsable: ETAPA_RESPONSABLES[etapa],
    total: rows.length,
    items: rows.map((r) => ({
      id_solicitud: r.id_solicitud,
      nombre_razon_social: r.nombre_razon_social,
      tipo_documento: r.tipo_documento,
      numero_documento: r.numero_documento,
      partner_id: r.partner_id,
      partner_alias: r.partner_alias,
      loan_id: r.loan_id,
      vendedor: r.vendedor,
      contacto_vendedor: r.contacto_vendedor,
      campos_etapa: camposEtapa(etapa, r),
      acciones_disponibles: ACCIONES[etapa] ?? [],
    })),
  }
}

// ---------------- v_riesgos ----------------
const SEVERIDAD: Record<string, number> = {
  cliente_niega_recepcion: 0,
  desembolsado_sin_gm_firmada: 1,
  activado_sin_gm_firmada: 2,
  activado_sin_data_maquina: 3,
  activado_sin_certificado: 4,
  desembolso_vencido_pendiente: 5,
  loan_sin_registro_desembolso: 6,
}

export function calcularRiesgos() {
  const hoy = hoyLocal()
  const out: Record<string, unknown>[] = []
  for (const s of getDb().solicitudes) {
    if (!s.proceso_activo) continue
    const d = desembolsoDe(s.loan_id)
    const legacy = s.id_solicitud <= ID_LEGACY_MAX
    const base = {
      id_solicitud: s.id_solicitud,
      loan_id: s.loan_id,
      nombre_razon_social: s.nombre_razon_social,
      partner_id: s.partner_id,
      partner_alias: s.partner_alias,
      vendedor: s.vendedor,
      contacto_vendedor: s.contacto_vendedor,
      es_legacy: legacy,
    }
    const add = (tipo: string, descripcion: string, etapa: string, resp: string, detectado: string) =>
      out.push({ ...base, tipo_riesgo: tipo, descripcion, etapa_saltada: etapa, responsable_notificar: resp, detectado_en: detectado })

    // R1
    if (s.loan_id && s.tiene_gm && s.gm_firmada_url == null && d?.estado_desembolso !== 'Desembolsado' && !legacy)
      add('activado_sin_gm_firmada', 'Activado sin GM firmada', 'Etapa 5 saltada', 'Operaciones', s.updated_at)
    // R2
    if (s.loan_id && s.tiene_gm && maquinaIncompleta(s) && !legacy)
      add('activado_sin_data_maquina', 'Activado sin data de máquina completa', 'Etapa 4 saltada', 'Operaciones', s.updated_at)
    // R3
    if (s.loan_id && s.tiene_gm === false && s.estado_certificado !== 'Completado')
      add('activado_sin_certificado', 'Activado sin certificado completado', 'Etapa 3 saltada', 'Backoffice', s.updated_at)
    // R4
    if (d && d.estado_desembolso === 'Pendiente' && parseFecha(d.fecha_desembolso_aprox) < hoy)
      add(
        'desembolso_vencido_pendiente',
        `Desembolso vencido y pendiente (${diffDays(hoy, parseFecha(d.fecha_desembolso_aprox))} días)`,
        'Etapa 7 estancada',
        'Tesorería',
        d.updated_at,
      )
    // R5
    if (s.loan_id && !d)
      add('loan_sin_registro_desembolso', 'Existe LOAN ID pero no hay fila en Desembolsos -- revisar integridad del sync', 'Dato faltante, no etapa saltada', 'Tesorería', s.updated_at)
    // R6
    if (s.tiene_gm && s.gm_firmada_url == null && d?.estado_desembolso === 'Desembolsado' && !legacy)
      add('desembolsado_sin_gm_firmada', 'Desembolsado sin GM firmada -- dinero entregado sin garantía firmada', 'Etapa 5 saltada + ya desembolsado', 'Operaciones', d.updated_at)
    // R7
    if (s.confirmacion_cliente === 'No he recibido máquina')
      add('cliente_niega_recepcion', 'El cliente respondió que no ha recibido la máquina', 'Etapa 6 -- cliente no confirma recepción', 'Activaciones', s.updated_at)
  }
  return out
}

export function getRiesgos(tipo?: string, partnerId?: number, ocultarLegacy?: boolean) {
  let items = calcularRiesgos()
  if (tipo) items = items.filter((r) => r.tipo_riesgo === tipo)
  if (partnerId != null) items = items.filter((r) => r.partner_id === partnerId)
  if (ocultarLegacy) items = items.filter((r) => !r.es_legacy)
  items.sort((a, b) => (SEVERIDAD[a.tipo_riesgo as string] ?? 99) - (SEVERIDAD[b.tipo_riesgo as string] ?? 99))
  return { total: items.length, items }
}

// ---------------- /inicio ----------------
export function getInicio() {
  const conteo: Record<number, number> = {}
  for (const s of getDb().solicitudes) {
    const e = etapaActiva(s)
    if (e >= 1) conteo[e] = (conteo[e] ?? 0) + 1
  }
  const riesgos = calcularRiesgos()
  return {
    conteo_etapas: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
      etapa_num: n,
      etiqueta: ETAPA_ETIQUETAS[n],
      responsable: ETAPA_RESPONSABLES[n],
      total: conteo[n] ?? 0,
    })),
    total_riesgos: riesgos.length,
    total_en_mora: getDb().prestamos.filter((p) => p.estado_cobranza === 'EN MORA').length,
    total_desembolsos_vencidos: riesgos.filter((r) => r.tipo_riesgo === 'desembolso_vencido_pendiente').length,
  }
}

// ---------------- /buscar ----------------
export function buscar(q: string) {
  return {
    resultados: getDb()
      .solicitudes.filter((s) => coincideBusqueda(s, q))
      .map((s) => ({
        id_solicitud: s.id_solicitud,
        loan_id: s.loan_id,
        nombre_razon_social: s.nombre_razon_social,
        partner_alias: s.partner_alias,
        etapa_num: etapaActiva(s),
      })),
  }
}

// ---------------- /stats/partners (v_stats_partner + filtro de fecha) ----------------
export function getStats(desde?: string, hasta?: string, agruparPorAlias?: boolean) {
  const { partners, solicitudes, desembolsos, prestamos } = getDb()
  const partnerDeSolicitud = new Map(solicitudes.map((s) => [s.id_solicitud, s.partner_id]))
  const partnerDeLoan = new Map(solicitudes.filter((s) => s.loan_id).map((s) => [s.loan_id!, s.partner_id]))
  const filtraFecha = Boolean(desde || hasta)

  let filas = partners.map((pa) => {
    let total = 0
    const desembolsados = new Set<string>()
    for (const d of desembolsos) {
      if (d.estado_desembolso !== 'Desembolsado' || partnerDeSolicitud.get(d.id_solicitud) !== pa.partner_id) continue
      if (filtraFecha) {
        const f = d.fecha_desembolso_real
        if (!f || (desde && f < desde) || (hasta && f > hasta)) continue
      }
      total += d.monto_desembolsar
      desembolsados.add(d.loan_id)
    }
    const delPartner = prestamos.filter((p) => partnerDeLoan.get(p.loan_id) === pa.partner_id)
    const enMora = delPartner.filter((p) => p.estado_cobranza === 'EN MORA')
    return {
      partner_id: pa.partner_id,
      razon_social: pa.razon_social,
      alias: pa.alias,
      comentarios: pa.comentarios,
      total_desembolsado: total,
      prestamos_desembolsados: desembolsados.size,
      prestamos_en_mora: enMora.length,
      saldo_total_mora: enMora.reduce((acc, p) => acc + p.saldo_mora, 0),
      prestamos_al_dia: delPartner.filter((p) => p.estado_cobranza === 'AL DÍA' || p.estado_cobranza === 'VENCE HOY').length,
    }
  })

  if (agruparPorAlias) {
    const por = new Map<string, (typeof filas)[number]>()
    for (const f of filas) {
      const acc = por.get(f.alias)
      if (!acc) por.set(f.alias, { ...f })
      else {
        acc.total_desembolsado += f.total_desembolsado
        acc.prestamos_desembolsados += f.prestamos_desembolsados
        acc.prestamos_en_mora += f.prestamos_en_mora
        acc.saldo_total_mora += f.saldo_total_mora
        acc.prestamos_al_dia += f.prestamos_al_dia
      }
    }
    filas = [...por.values()]
  }

  return {
    kpis: {
      total_desembolsado: filas.reduce((a, p) => a + p.total_desembolsado, 0),
      prestamos_activos: filas.reduce((a, p) => a + p.prestamos_en_mora + p.prestamos_al_dia, 0),
      cartera_en_mora: filas.reduce((a, p) => a + p.saldo_total_mora, 0),
      total_en_mora: filas.reduce((a, p) => a + p.prestamos_en_mora, 0),
    },
    partners: filas,
  }
}

// ---------------- prestamo_service (detalle + timeline) ----------------
function estadoNodo(etapa: number, actual: number, s: SolicitudRow) {
  if (etapa > actual) return 'pendiente'
  if (etapa === actual) return 'actual'
  if (etapa === 3 && s.estado_certificado !== 'Completado') return 'saltada'
  if (etapa === 4 && s.tiene_gm && maquinaIncompleta(s)) return 'saltada'
  if (etapa === 5 && s.tiene_gm && !s.gm_firmada_url) return 'saltada'
  return 'completado'
}

function construirDetalle(s: SolicitudRow) {
  const prestamo = prestamoDe(s.loan_id)
  const desembolso = desembolsoDe(s.loan_id)
  const pagos = s.loan_id ? getDb().pagos.filter((p) => p.loan_id === s.loan_id) : []
  const actual = etapaActiva(s)
  const fechas: Record<number, string | null> = {
    1: null,
    2: s.timestamp_firma,
    3: null,
    4: null,
    5: s.timestamp_gm,
    6: prestamo?.fecha_activacion ?? null,
    7: desembolso ? desembolso.fecha_desembolso_real ?? desembolso.fecha_desembolso_aprox : null,
    8: prestamo?.fecha_activacion ?? null,
  }
  return {
    solicitud: s,
    prestamo,
    desembolso,
    pagos,
    timeline: [1, 2, 3, 4, 5, 6, 7, 8].map((e) => ({
      etapa: e,
      etiqueta: ETAPA_ETIQUETAS[e],
      estado: estadoNodo(e, actual, s),
      fecha: fechas[e],
    })),
  }
}

export function getDetallePorLoan(loanId: string) {
  const s = getDb().solicitudes.find((x) => x.loan_id === loanId)
  if (!s) throw new DemoHttpError(404, 'not_found', `No existe solicitud con loan_id ${loanId}`)
  return construirDetalle(s)
}

export function getDetallePorSolicitud(id: number) {
  const s = getDb().solicitudes.find((x) => x.id_solicitud === id)
  if (!s) throw new DemoHttpError(404, 'not_found', `No existe solicitud con id_solicitud ${id}`)
  return construirDetalle(s)
}

// ---------------- write_service ----------------
function normalizarValor(field: string, value: unknown): unknown {
  if (!field.startsWith('maquina_')) return value
  if (value === '' || value == null) return null
  if (field === 'maquina_valor') {
    const n = Number(String(value).replace(/[^\d]/g, ''))
    return Number.isFinite(n) && n > 0 ? n : null
  }
  return String(value).trim()
}

/** Simula lo que hace el escenario de Make al recibir el webhook de "Activar":
 * crea el préstamo (pestaña PRESTAMOS) y su fila de desembolso pendiente. */
function crearPrestamo(s: SolicitudRow): string {
  const data = getDb()
  const loanId = `P-${data.siguiente_loan++}`
  const hoy = hoyLocal()
  s.loan_id = loanId
  s.estado_aprobacion = 'Aprobado - Activo'
  const prestamo: PrestamoRow = {
    loan_id: loanId,
    id_solicitud: s.id_solicitud,
    fecha_activacion: iso(hoy),
    capital_original: s.saldo_capital,
    plazo_cuotas: s.plazo,
    modalidad: 'CUOTA',
    tasa_ea: 0.2748,
    fecha_primer_pago: iso(addDays(hoy, 30)),
    estado_cobranza: 'AL DÍA',
    dias_mora: 0,
    saldo_capital_vigente: s.saldo_capital,
    saldo_mora: 0,
    proxima_fecha_pago: iso(addDays(hoy, 30)),
    proximo_pago_valor: s.valor_cuota,
    fecha_desembolso: null,
    partner_alias: s.partner_alias,
    client_full_name: s.nombre_razon_social,
  }
  const descuento = s.partner_id === 3 ? 0.03 : 0.02
  const desembolso: DesembolsoRow = {
    id_solicitud: s.id_solicitud,
    loan_id: loanId,
    fecha_activacion: iso(hoy),
    monto_desembolsar: Math.round((s.saldo_capital * (1 - descuento)) / 1000) * 1000,
    descuento_partner: Math.round((s.saldo_capital * descuento) / 1000) * 1000,
    dias_retraso_desembolso: null,
    fecha_desembolso_aprox: iso(addDays(hoy, 2)),
    fecha_desembolso_real: null,
    estado_desembolso: 'Pendiente',
    tiene_gm_desembolso: s.tiene_gm,
    comprobante_url: null,
    updated_at: ahoraTs(),
  }
  data.prestamos.push(prestamo)
  data.desembolsos.push(desembolso)
  return loanId
}

export function patchSolicitud(id: number, field: string, rawValue: unknown) {
  if (!(field in SOLICITUDES_EDITABLES)) throw new DemoHttpError(422, 'validation_error', `Campo '${field}' no es editable`)
  const permitidos = SOLICITUDES_EDITABLES[field]
  if (permitidos && !permitidos.includes(rawValue))
    throw new DemoHttpError(422, 'validation_error', `Valor '${String(rawValue)}' no permitido para '${field}'`)
  const s = getDb().solicitudes.find((x) => x.id_solicitud === id)
  if (!s) throw new DemoHttpError(404, 'not_found', `No existe la solicitud ${id}`)

  const value = normalizarValor(field, rawValue)
  ;(s as unknown as Record<string, unknown>)[field] = value
  s.updated_at = ahoraTs()

  // Al aprobar, el flujo real genera y envía el link de firma del contrato.
  if (field === 'estado_aprobacion' && APROBADOS.includes(value as string) && !s.url_firma_contrato) {
    s.url_firma_contrato = `/demo/documento.html?tipo=firma-contrato&id=${id}`
    s.estado_contrato = 'Enviado'
  }

  const result: Record<string, unknown> = { ok: true, id_solicitud: id, field, new_value: value, sheet_sync: 'success' }
  if (field === 'activar' && value === 'Activado') {
    if (!s.loan_id) result.loan_id = crearPrestamo(s)
    result.activar_webhook = 'success'
  }
  guardar()
  return result
}

export function patchPrestamo(loanId: string, field: string, value: unknown, fechaReal?: string) {
  if (field !== 'estado_desembolso' || !['Pendiente', 'Desembolsado'].includes(value as string))
    throw new DemoHttpError(422, 'validation_error', `Campo '${field}' no es editable`)
  const d = desembolsoDe(loanId)
  if (!d) throw new DemoHttpError(404, 'not_found', `No existe desembolso para el préstamo ${loanId}`)
  d.estado_desembolso = value as string
  d.updated_at = ahoraTs()
  const p = prestamoDe(loanId)
  if (value === 'Desembolsado') {
    const hoy = hoyLocal()
    d.fecha_desembolso_real = fechaReal ?? iso(hoy)
    d.dias_retraso_desembolso = Math.max(0, diffDays(parseFecha(d.fecha_desembolso_real), parseFecha(d.fecha_desembolso_aprox)))
    d.comprobante_url = `/demo/documento.html?tipo=comprobante&id=${d.id_solicitud}`
    if (p) {
      p.fecha_desembolso = d.fecha_desembolso_real
      p.fecha_primer_pago = iso(addDays(hoy, 30))
      p.proxima_fecha_pago = p.fecha_primer_pago
      p.estado_cobranza = 'AL DÍA'
    }
  }
  guardar()
  return { ok: true, loan_id: loanId, field, new_value: value, sheet_sync: 'success' }
}

export function reenviarMensajes(id: number) {
  if (!getDb().solicitudes.some((s) => s.id_solicitud === id))
    throw new DemoHttpError(404, 'not_found', `No existe la solicitud ${id}`)
  return { ok: true, id_solicitud: id, reenviado_en: new Date().toISOString() }
}
