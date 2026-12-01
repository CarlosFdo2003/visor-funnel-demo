// Generador determinístico de data ficticia. Todo (nombres, documentos,
// montos, teléfonos) es inventado; las fechas se calculan relativas a "hoy"
// para que los estados (mora, desembolsos vencidos, etc.) siempre se vean vivos.
import type { DemoDb, DesembolsoRow, PagoRow, PartnerRow, PrestamoRow, SolicitudRow } from './types'
import { addDays, diffDays, iso, ts } from './fechas'

export const DB_VERSION = 3

// ---------- PRNG con semilla (mulberry32) ----------
function crearRng(seed: number) {
  let a = seed
  const next = () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const int = (min: number, max: number) => Math.floor(next() * (max - min + 1)) + min
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(next() * arr.length)]
  return { next, int, pick }
}

// ---------- Catálogos ficticios ----------
type Sector = 'panaderia' | 'confeccion' | 'refrigeracion' | 'restaurante' | 'cafeteria' | 'lavanderia'

interface Maquina {
  tipo: string
  ref: string
  min: number
  max: number
}

const MAQUINAS: Record<Sector, Maquina[]> = {
  panaderia: [
    { tipo: 'Horno rotativo a gas', ref: 'HR-36G', min: 18_000_000, max: 42_000_000 },
    { tipo: 'Amasadora espiral', ref: 'AE-25', min: 6_000_000, max: 12_000_000 },
    { tipo: 'Laminadora de masa', ref: 'LM-500', min: 9_000_000, max: 16_000_000 },
  ],
  confeccion: [
    { tipo: 'Máquina plana industrial', ref: 'PL-8700', min: 2_600_000, max: 4_500_000 },
    { tipo: 'Fileteadora 5 hilos', ref: 'FL-747', min: 3_500_000, max: 6_000_000 },
    { tipo: 'Bordadora 6 cabezas', ref: 'BD-1506', min: 35_000_000, max: 58_000_000 },
  ],
  refrigeracion: [
    { tipo: 'Congelador horizontal', ref: 'CH-500L', min: 3_500_000, max: 6_000_000 },
    { tipo: 'Nevera exhibidora 2 puertas', ref: 'NE-2P', min: 6_500_000, max: 11_000_000 },
    { tipo: 'Máquina de helado suave', ref: 'HS-3S', min: 18_000_000, max: 30_000_000 },
  ],
  restaurante: [
    { tipo: 'Freidora industrial doble', ref: 'FR-2C', min: 4_000_000, max: 7_000_000 },
    { tipo: 'Estufa industrial 6 puestos', ref: 'EI-6Q', min: 5_000_000, max: 9_000_000 },
    { tipo: 'Horno combinado', ref: 'HC-10', min: 25_000_000, max: 45_000_000 },
  ],
  cafeteria: [
    { tipo: 'Cafetera espresso 2 grupos', ref: 'CE-2G', min: 12_000_000, max: 22_000_000 },
    { tipo: 'Molino de café', ref: 'MC-64', min: 3_000_000, max: 6_000_000 },
  ],
  lavanderia: [
    { tipo: 'Lavadora industrial 25 kg', ref: 'LI-25', min: 20_000_000, max: 38_000_000 },
    { tipo: 'Secadora industrial 30 kg', ref: 'SI-30', min: 16_000_000, max: 28_000_000 },
  ],
}

const NEGOCIOS: Record<Sector, string[]> = {
  panaderia: ['Panadería La Espiga', 'Pan de Casa', 'Panificadora El Trigal', 'Pastelería Dulce Hogar', 'Panadería San Isidro'],
  confeccion: ['Confecciones Brisa', 'Taller Hilos de Oro', 'Dotaciones El Dorado', 'Confecciones Kiara', 'Moda Urbana Taller'],
  refrigeracion: ['Heladería Polo Norte', 'Minimercado La 45', 'Carnes Frías El Corral', 'Fruver La Cosecha', 'Paletería Tropical'],
  restaurante: ['Restaurante El Fogón', 'Asadero Los Primos', 'Comidas Rápidas Mr. Pollo', 'Sazón de la Abuela', 'Corrientazo La 70'],
  cafeteria: ['Café Origen', 'Tostadores del Quindío', 'Café de la Esquina', 'Barra Espresso 24'],
  lavanderia: ['Lavandería Burbujas', 'Lavaseco Express', 'Lavandería Punto Limpio'],
}

const NOMBRES = ['Andrés', 'Camila', 'Jhon Fredy', 'Luz Marina', 'Diego', 'Paola', 'Yeison', 'Marta Lucía', 'Hernán', 'Sandra', 'Wilmer', 'Daniela', 'Óscar', 'Leidy', 'Fabián', 'Gloria', 'Édgar', 'Natalia', 'Rubén', 'Adriana', 'Jairo', 'Claudia', 'Mauricio', 'Yuliana', 'Arley', 'Rosa Elena']
const APELLIDOS = ['Restrepo Gómez', 'Cardona Ríos', 'Valencia Mejía', 'Ospina Herrera', 'Salazar Quintero', 'Muñoz Patiño', 'Zapata Arango', 'Rincón Vargas', 'Gaitán López', 'Castaño Duque', 'Bermúdez Rojas', 'Pineda Suárez', 'Londoño Henao', 'Correa Marín', 'Agudelo Pérez', 'Montoya Giraldo', 'Torres Cabrera', 'Ramírez Ocampo']
const CIUDADES = ['Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Bucaramanga', 'Pereira', 'Manizales', 'Cartagena', 'Ibagué', 'Armenia']

interface PartnerDef extends PartnerRow {
  sector: Sector
  vendedores: [string, string][]
}

const PARTNERS: PartnerDef[] = [
  { partner_id: 1, razon_social: 'Hornos y Equipos Andina S.A.S.', alias: 'Andina', comentarios: 'Partner ancla · convenio desde 2025', sector: 'panaderia', vendedores: [['Julián Arbeláez', '3005550141'], ['Mónica Tobón', '3005550142']] },
  { partner_id: 2, razon_social: 'Textiles & Máquinas JM S.A.S.', alias: 'JM Textil', comentarios: null, sector: 'confeccion', vendedores: [['Felipe Navarro', '3005550151'], ['Karen Lozano', '3005550152']] },
  { partner_id: 3, razon_social: 'FríoValle Refrigeración S.A.S.', alias: 'FríoValle', comentarios: 'Descuento partner 3%', sector: 'refrigeracion', vendedores: [['Sebastián Uribe', '3005550161'], ['Lina Cifuentes', '3005550162']] },
  { partner_id: 4, razon_social: 'Gastro Equipos del Caribe Ltda.', alias: 'GastroCaribe', comentarios: null, sector: 'restaurante', vendedores: [['Ricardo Fontalvo', '3005550171'], ['Vanessa Pacheco', '3005550172']] },
  { partner_id: 5, razon_social: 'Barista Pro Colombia S.A.S.', alias: 'Barista Pro', comentarios: 'Nuevo · onboarding Q3', sector: 'cafeteria', vendedores: [['Tomás Echeverri', '3005550181'], ['Ana María Velasco', '3005550182']] },
  { partner_id: 6, razon_social: 'LavaTec Industrial S.A.S.', alias: 'LavaTec', comentarios: null, sector: 'lavanderia', vendedores: [['Gustavo Rendón', '3005550191'], ['Diana Mora', '3005550192']] },
  { partner_id: 7, razon_social: 'Hornos y Equipos Andina — Sede Medellín', alias: 'Andina', comentarios: 'Misma marca, otra razón social', sector: 'panaderia', vendedores: [['Esteban Mesa', '3005550143'], ['Paula Villegas', '3005550144']] },
]

const MEDIOS_PAGO: [string, string][] = [
  ['Transf. Bancolombia', 'Transferencia Bancolombia'],
  ['Trans Bancolombia', 'Transferencia Bancolombia'],
  ['PSE', 'PSE'],
  ['Nequi', 'Nequi'],
  ['Corresponsal', 'Corresponsal bancario'],
]

// ---------- Plan de casos: qué historia cuenta cada solicitud ----------
type Cobranza = 'AL DÍA' | 'VENCE HOY' | 'EN MORA' | 'PAGADO'
type Entrega = 'completa' | 'sin_confirmacion' | 'niega' | 'sin_marcar'

interface Plan {
  stage: number // etapa "natural" alcanzada (0 = fuera)
  legacy?: boolean
  out?: 'rechazado' | 'desistio'
  cobranza?: Cobranza
  gm?: boolean
  entrega?: Entrega
  riesgo?: 'R1' | 'R2' | 'R3' | 'R4' | 'R5' | 'R6' | 'R7'
  certEstado?: string
}

function rep(n: number, p: Plan): Plan[] {
  return Array.from({ length: n }, () => ({ ...p }))
}

const PLANES: Plan[] = [
  // --- Legacy (ID <= 35): préstamos de antes de migrar al visor ---
  ...rep(7, { stage: 8, legacy: true, cobranza: 'PAGADO' }),
  ...rep(8, { stage: 8, legacy: true, cobranza: 'AL DÍA' }),
  ...rep(3, { stage: 8, legacy: true, cobranza: 'EN MORA' }),
  { stage: 8, legacy: true, cobranza: 'AL DÍA', gm: false, riesgo: 'R3' },
  { stage: 0, legacy: true, out: 'rechazado' },
  { stage: 0, legacy: true, out: 'rechazado' },
  { stage: 0, legacy: true, out: 'desistio' },
  ...rep(2, { stage: 8, legacy: true, cobranza: 'AL DÍA' }),
  // --- Operación actual ---
  ...rep(5, { stage: 8, cobranza: 'AL DÍA' }),
  ...rep(2, { stage: 8, cobranza: 'VENCE HOY' }),
  ...rep(2, { stage: 8, cobranza: 'EN MORA' }),
  { stage: 8, cobranza: 'AL DÍA', gm: true, riesgo: 'R6' },
  ...rep(3, { stage: 7 }),
  { stage: 7, riesgo: 'R4' },
  { stage: 7, riesgo: 'R4' },
  { stage: 7, riesgo: 'R5' },
  { stage: 7, gm: true, riesgo: 'R1' },
  { stage: 7, gm: true, riesgo: 'R2' },
  { stage: 6, gm: true, entrega: 'completa' },
  { stage: 6, gm: false, entrega: 'completa' },
  { stage: 6, entrega: 'sin_confirmacion' },
  { stage: 6, entrega: 'niega', riesgo: 'R7' },
  { stage: 6, entrega: 'sin_marcar' },
  ...rep(3, { stage: 5, gm: true }),
  ...rep(3, { stage: 4, gm: true }),
  { stage: 3, certEstado: 'Pendiente' },
  { stage: 3, certEstado: 'En revisión' },
  { stage: 3, certEstado: 'Pendiente' },
  ...rep(4, { stage: 2 }),
  ...rep(5, { stage: 1 }),
  { stage: 0, out: 'rechazado' },
  { stage: 0, out: 'desistio' },
]

// ---------- Finanzas ----------
function tasaMensual(ea: number) {
  return Math.pow(1 + ea, 1 / 12) - 1
}

function cuotaFija(capital: number, ea: number, n: number) {
  const r = tasaMensual(ea)
  return (capital * r) / (1 - Math.pow(1 + r, -n))
}

const redondear = (v: number, a = 100) => Math.round(v / a) * a

// ---------- Generación ----------
interface Borrador {
  plan: Plan
  fechaBase: Date // fecha de solicitud
  s: Omit<SolicitudRow, 'id_solicitud' | 'loan_id'>
  // datos de préstamo (si aplica), se resuelven al asignar IDs
  activacion?: Date
  desembolsoReal?: Date | null
  mesesTranscurridos?: number
  offsetDias?: number
  tasa: number
}

export function generarDb(hoy: Date): DemoDb {
  const rng = crearRng(20261201)
  const borradores: Borrador[] = []
  const usados = new Set<string>()

  for (const plan of PLANES) {
    const partner = rng.pick(PARTNERS)
    const [vendedor, contacto] = rng.pick(partner.vendedores)
    const sector = partner.sector

    // --- máquina y monto ---
    let maq = rng.pick(MAQUINAS[sector])
    const quiereGm = plan.gm ?? (plan.stage === 4 || plan.stage === 5 ? true : undefined)
    if (quiereGm !== undefined) {
      const candidatas = MAQUINAS[sector].filter((m) => (quiereGm ? m.max >= 12_000_000 : m.max < 12_000_000))
      const pool = candidatas.length ? candidatas : Object.values(MAQUINAS).flat().filter((m) => (quiereGm ? m.max >= 12_000_000 : m.max < 12_000_000))
      maq = rng.pick(pool)
    }
    const valor = redondear(rng.int(maq.min, maq.max), 50_000)
    const tieneGm = quiereGm ?? valor >= 10_000_000

    // --- cliente ---
    let nombre: string
    let tipoDoc: string
    let numDoc: string
    let negocio: string
    let esEmpresa = rng.next() < 0.35
    let intentos = 0
    do {
      negocio = rng.pick(NEGOCIOS[sector])
      // si los nombres de empresa del sector se agotan, se cae a persona natural
      if (++intentos > 8) esEmpresa = false
      if (esEmpresa) {
        nombre = `${negocio} S.A.S.`
        tipoDoc = 'NIT'
        numDoc = `9${rng.int(10_000_000, 99_999_999)}-${rng.int(0, 9)}`
      } else {
        nombre = `${rng.pick(NOMBRES)} ${rng.pick(APELLIDOS)}`
        tipoDoc = 'CC'
        numDoc = String(rng.int(10_000_000, 1_199_999_999))
      }
    } while (usados.has(nombre))
    usados.add(nombre)

    // --- condiciones del crédito ---
    const pct = rng.pick([0.1, 0.15, 0.2, 0.3])
    const cuotaInicial = redondear(valor * pct, 10_000)
    const saldo = valor - cuotaInicial
    const tasa = rng.pick([0.2482, 0.2615, 0.2748, 0.2899])
    let plazo = saldo < 6_000_000 ? rng.pick([6, 9]) : saldo < 20_000_000 ? rng.pick([9, 12, 18]) : rng.pick([12, 18, 24])

    // --- línea de tiempo según la etapa ---
    let fechaBase: Date
    let activacion: Date | undefined
    let desembolsoReal: Date | null | undefined
    let meses: number | undefined
    let offset: number | undefined

    if (plan.stage === 8) {
      if (plan.legacy) {
        meses = rng.int(7, 11)
      } else {
        meses = rng.int(1, 5)
      }
      if (plan.cobranza === 'PAGADO') plazo = 6
      else if (plazo <= meses + 1) plazo = rng.pick([12, 18, 24].filter((p) => p > meses! + 1))
      if (plan.cobranza === 'EN MORA') meses = Math.max(meses, 2)
      offset = plan.cobranza === 'VENCE HOY' ? 0 : rng.int(2, 25)
      desembolsoReal = addDays(hoy, -(30 * meses + offset))
      activacion = addDays(desembolsoReal, -rng.int(1, 3))
      fechaBase = addDays(activacion, -rng.int(9, 16))
    } else if (plan.stage === 7) {
      activacion = addDays(hoy, plan.riesgo === 'R4' ? -rng.int(7, 13) : -rng.int(0, 1))
      desembolsoReal = null
      fechaBase = addDays(activacion, -rng.int(9, 16))
    } else if (plan.stage === 0) {
      fechaBase = addDays(hoy, plan.legacy ? -rng.int(235, 330) : -rng.int(5, 30))
    } else {
      const rango: Record<number, [number, number]> = { 1: [0, 3], 2: [3, 9], 3: [6, 13], 4: [8, 16], 5: [10, 19], 6: [12, 22] }
      const [a, b] = rango[plan.stage]
      fechaBase = addDays(hoy, -rng.int(a, b))
    }

    const cuotaBase = cuotaFija(saldo, tasa, plazo)
    const comision = redondear(saldo * 0.004)
    const valorCuota = redondear(cuotaBase + comision * 1.19)

    const hora = () => `${String(rng.int(8, 18)).padStart(2, '0')}:${String(rng.int(0, 59)).padStart(2, '0')}`
    const firma = addDays(fechaBase, rng.int(1, 3))
    const gmFecha = addDays(firma, rng.int(2, 4))

    // "nivel" = hasta qué etapa llegó el proceso por sí mismo
    const nivel = plan.stage === 0 ? (plan.out === 'desistio' ? 3 : 1) : plan.stage
    const aprobado = nivel >= 2 && plan.out !== 'rechazado'
    const conLoan = plan.stage >= 7

    const s: Borrador['s'] = {
      partner_id: partner.partner_id,
      partner_alias: partner.alias,
      timestamp_solicitud: ts(fechaBase, hora()),
      nombre_razon_social: nombre,
      apellidos: null,
      tipo_documento: tipoDoc,
      numero_documento: numDoc,
      correo: `${nombre.split(' ')[0].toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')}${rng.int(10, 99)}@correo-demo.co`,
      celular: `30055${rng.int(10000, 99999)}`,
      nombre_negocio: negocio,
      ciudad: rng.pick(CIUDADES),
      monto_pedido: valor,
      plazo,
      saldo_capital: saldo,
      pct_cuota_inicial: pct,
      cuota_inicial: cuotaInicial,
      valor_cuota: valorCuota,
      estado_aprobacion: plan.out === 'rechazado' ? 'Rechazado' : !aprobado ? 'Pendiente de autorización' : conLoan ? 'Aprobado - Activo' : nivel >= 3 ? 'Aprobado - Firmado' : 'Aprobado - En Firma',
      estado_contrato: plan.out === 'rechazado' ? 'Rechazado por política de riesgo' : nivel >= 3 ? 'Firmado' : aprobado ? 'Enviado' : null,
      url_firma_contrato: aprobado ? 'pendiente' : null,
      timestamp_firma: nivel >= 3 ? ts(firma, hora()) : null,
      url_contrato_firmado: nivel >= 3 ? 'pendiente' : null,
      estado_certificado: nivel >= 4 ? 'Completado' : nivel === 3 ? plan.certEstado ?? 'Pendiente' : null,
      tiene_gm: tieneGm,
      enlace_gm: tieneGm && nivel >= 3 ? 'pendiente' : null,
      gm_firmada_url: tieneGm && nivel >= 6 ? 'pendiente' : null,
      timestamp_gm: tieneGm && nivel >= 6 ? ts(gmFecha, hora()) : null,
      maquina_tipo_bien: nivel >= 5 || (nivel === 4 && rng.next() < 0.5) ? maq.tipo : null,
      maquina_referencia: nivel >= 5 ? `${maq.ref}-${rng.int(100, 999)}` : null,
      maquina_serie: nivel >= 5 ? `SN${rng.int(1_000_000, 9_999_999)}` : null,
      maquina_valor: nivel >= 5 ? valor : null,
      activar: conLoan ? 'Activado' : nivel >= 6 ? 'Pendiente' : null,
      vendedor,
      contacto_vendedor: contacto,
      proceso_activo: plan.out !== 'desistio',
      entrega_marcada_at: null,
      acta_entrega_url: null,
      foto_maquina_url: null,
      foto_local_url: null,
      confirmacion_cliente: null,
      updated_at: ts(conLoan && activacion ? activacion : fechaBase, hora()),
    }

    // --- entrega de máquina (flujo Tally + WhatsApp) ---
    const entrega: Entrega | undefined = plan.entrega ?? (conLoan && !plan.legacy ? 'completa' : undefined)
    if (entrega && entrega !== 'sin_marcar') {
      const marca = conLoan && activacion ? addDays(activacion, -1) : addDays(hoy, -rng.int(0, 2))
      s.entrega_marcada_at = ts(marca, hora())
      s.acta_entrega_url = '/demo/acta-entrega.svg'
      s.foto_maquina_url = '/demo/foto-maquina.svg'
      s.foto_local_url = '/demo/foto-local.svg'
      if (entrega === 'completa') s.confirmacion_cliente = 'Confirmo que la recibí'
      if (entrega === 'niega') {
        s.confirmacion_cliente = 'No he recibido máquina'
        s.foto_local_url = null
      }
      if (entrega === 'sin_confirmacion') s.foto_local_url = rng.next() < 0.5 ? null : s.foto_local_url
    }

    // --- casos de riesgo: el paso que se saltó ---
    if (plan.legacy && tieneGm) {
      // Hueco de migración conocido: GM y data de máquina nunca se migraron.
      s.gm_firmada_url = null
      s.timestamp_gm = null
      s.maquina_referencia = null
      s.maquina_serie = null
      s.maquina_valor = null
    }
    if (plan.riesgo === 'R1' || plan.riesgo === 'R6') {
      s.gm_firmada_url = null
      s.timestamp_gm = null
    }
    if (plan.riesgo === 'R2') {
      s.maquina_serie = null
      s.maquina_valor = null
    }
    if (plan.riesgo === 'R3') s.estado_certificado = 'Pendiente'

    borradores.push({ plan, fechaBase, s, activacion, desembolsoReal, mesesTranscurridos: meses, offsetDias: offset, tasa })
  }

  // IDs en orden cronológico de solicitud (los legacy quedan <= 35 por construcción).
  borradores.sort((a, b) => a.fechaBase.getTime() - b.fechaBase.getTime())

  const solicitudes: SolicitudRow[] = []
  const prestamos: PrestamoRow[] = []
  const desembolsos: DesembolsoRow[] = []
  const pagos: PagoRow[] = []
  let loanSeq = 1
  let paySeq = 1
  const rngPagos = crearRng(77)

  // Los préstamos se numeran por fecha de activación, no por ID de solicitud.
  const conPrestamo = borradores
    .map((b, i) => ({ b, id: 12 + i }))
    .filter(({ b }) => b.activacion)
    .sort((x, y) => x.b.activacion!.getTime() - y.b.activacion!.getTime())
  const loanPorId = new Map<number, string>()
  for (const { id } of conPrestamo) loanPorId.set(id, `P-${loanSeq++}`)

  borradores.forEach((b, i) => {
    const id = 12 + i
    const loanId = loanPorId.get(id) ?? null
    const s: SolicitudRow = { ...b.s, id_solicitud: id, loan_id: loanId }
    const doc = (tipo: string) => `/demo/documento.html?tipo=${tipo}&id=${id}`
    if (s.url_firma_contrato) s.url_firma_contrato = doc('firma-contrato')
    if (s.url_contrato_firmado) s.url_contrato_firmado = doc('contrato')
    if (s.enlace_gm) s.enlace_gm = doc('firma-gm')
    if (s.gm_firmada_url) s.gm_firmada_url = doc('gm')
    solicitudes.push(s)

    if (!loanId || !b.activacion) return
    const A = b.activacion
    const aprox = addDays(A, 2)
    const plazo = s.plazo
    const tasa = b.tasa
    const r = tasaMensual(tasa)
    const cuotaBase = cuotaFija(s.saldo_capital, tasa, plazo)
    const comision = redondear(s.saldo_capital * 0.004)
    const iva = redondear(comision * 0.19)

    const prestamo: PrestamoRow = {
      loan_id: loanId,
      id_solicitud: id,
      fecha_activacion: iso(A),
      capital_original: s.saldo_capital,
      plazo_cuotas: plazo,
      modalidad: 'CUOTA',
      tasa_ea: tasa,
      fecha_primer_pago: iso(addDays(A, 30)),
      estado_cobranza: 'AL DÍA',
      dias_mora: 0,
      saldo_capital_vigente: s.saldo_capital,
      saldo_mora: 0,
      proxima_fecha_pago: iso(addDays(A, 30)),
      proximo_pago_valor: s.valor_cuota,
      fecha_desembolso: null,
      partner_alias: s.partner_alias,
      client_full_name: s.nombre_razon_social,
    }

    const descuento = s.partner_id === 3 ? 0.03 : 0.02
    const desembolso: DesembolsoRow = {
      id_solicitud: id,
      loan_id: loanId,
      fecha_activacion: iso(A),
      monto_desembolsar: redondear(s.saldo_capital * (1 - descuento), 1000),
      descuento_partner: redondear(s.saldo_capital * descuento, 1000),
      dias_retraso_desembolso: null,
      fecha_desembolso_aprox: iso(aprox),
      fecha_desembolso_real: null,
      estado_desembolso: 'Pendiente',
      tiene_gm_desembolso: s.tiene_gm,
      comprobante_url: null,
      updated_at: ts(A, '10:15'),
    }

    if (b.plan.stage === 8 && b.desembolsoReal) {
      const D = b.desembolsoReal
      const n = b.mesesTranscurridos!
      const due = (k: number) => addDays(D, 30 * k)
      desembolso.estado_desembolso = 'Desembolsado'
      desembolso.fecha_desembolso_real = iso(D)
      desembolso.dias_retraso_desembolso = Math.max(0, diffDays(D, aprox))
      desembolso.comprobante_url = `/demo/documento.html?tipo=comprobante&id=${id}`
      desembolso.updated_at = ts(D, '11:40')
      prestamo.fecha_desembolso = iso(D)
      prestamo.fecha_primer_pago = iso(due(1))

      const cob = b.plan.cobranza!
      let pagadas: number
      if (cob === 'PAGADO') pagadas = plazo
      else if (cob === 'VENCE HOY') pagadas = n - 1
      else if (cob === 'EN MORA') pagadas = Math.max(0, n - rngPagos.int(1, Math.min(3, n)))
      else pagadas = n

      let saldoCap = s.saldo_capital
      for (let k = 1; k <= pagadas; k++) {
        const interes = saldoCap * r
        const capital = Math.min(saldoCap, cuotaBase - interes)
        saldoCap -= capital
        const tarde = cob === 'EN MORA' && rngPagos.next() < 0.4
        const fecha = addDays(due(k), tarde ? rngPagos.int(3, 12) : -rngPagos.int(0, 3))
        const mora = tarde ? redondear(cuotaBase * 0.0021 * diffDays(fecha, due(k))) : 0
        const [raw, norm] = rngPagos.pick(MEDIOS_PAGO)
        pagos.push({
          payment_id: `PAY-${String(paySeq++).padStart(4, '0')}`,
          loan_id: loanId,
          fecha_pago: iso(fecha),
          valor: redondear(capital + interes) + comision + iva + mora,
          tipo_pago: 'PAGO_NORMAL',
          abono_capital: redondear(capital),
          abono_interes_corriente: redondear(interes),
          abono_interes_mora: mora,
          abono_comision: comision,
          abono_iva: iva,
          medio_pago_raw: raw,
          medio_pago_normalizado: norm,
        })
      }
      // las cuotas vencen en días hábiles/fines de semana por igual; si el
      // último pago quedó "en el futuro" (pago anticipado), se respeta.
      pagos.sort((x, y) => x.fecha_pago.localeCompare(y.fecha_pago))

      prestamo.saldo_capital_vigente = Math.max(0, redondear(saldoCap))
      if (cob === 'PAGADO') {
        prestamo.estado_cobranza = 'PAGADO'
        prestamo.saldo_capital_vigente = 0
        prestamo.proxima_fecha_pago = null
        prestamo.proximo_pago_valor = null
      } else if (cob === 'EN MORA') {
        const primeraImpaga = due(pagadas + 1)
        const dias = diffDays(hoy, primeraImpaga)
        const vencidas = n - pagadas
        prestamo.estado_cobranza = 'EN MORA'
        prestamo.dias_mora = dias
        prestamo.saldo_mora = redondear(vencidas * s.valor_cuota + cuotaBase * 0.0021 * dias)
        prestamo.proxima_fecha_pago = iso(primeraImpaga)
        prestamo.proximo_pago_valor = prestamo.saldo_mora
      } else if (cob === 'VENCE HOY') {
        prestamo.estado_cobranza = 'VENCE HOY'
        prestamo.proxima_fecha_pago = iso(hoy)
      } else {
        prestamo.estado_cobranza = 'AL DÍA'
        prestamo.proxima_fecha_pago = iso(due(pagadas + 1))
      }
    }

    prestamos.push(prestamo)
    if (b.plan.riesgo !== 'R5') desembolsos.push(desembolso)
  })

  return {
    version: DB_VERSION,
    generado_el: iso(hoy),
    siguiente_loan: loanSeq,
    partners: PARTNERS.map(({ partner_id, razon_social, alias, comentarios }) => ({ partner_id, razon_social, alias, comentarios })),
    solicitudes,
    prestamos,
    desembolsos,
    pagos,
  }
}
