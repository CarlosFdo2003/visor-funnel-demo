// Tablas del "backend" simulado. Espejo de las tablas funnel_* de Supabase en
// producción (ver sql/001_tablas.sql del proyecto original).

export interface PartnerRow {
  partner_id: number
  razon_social: string
  alias: string
  comentarios: string | null
}

export interface SolicitudRow {
  id_solicitud: number
  partner_id: number
  partner_alias: string
  timestamp_solicitud: string
  nombre_razon_social: string
  apellidos: string | null
  tipo_documento: string
  numero_documento: string
  correo: string
  celular: string
  nombre_negocio: string
  ciudad: string
  monto_pedido: number
  plazo: number
  saldo_capital: number
  pct_cuota_inicial: number
  cuota_inicial: number
  valor_cuota: number
  estado_aprobacion: string
  estado_contrato: string | null
  url_firma_contrato: string | null
  timestamp_firma: string | null
  url_contrato_firmado: string | null
  estado_certificado: string | null
  tiene_gm: boolean
  enlace_gm: string | null
  gm_firmada_url: string | null
  timestamp_gm: string | null
  maquina_tipo_bien: string | null
  maquina_referencia: string | null
  maquina_serie: string | null
  maquina_valor: number | null
  activar: string | null
  vendedor: string
  contacto_vendedor: string
  proceso_activo: boolean
  loan_id: string | null
  entrega_marcada_at: string | null
  acta_entrega_url: string | null
  foto_maquina_url: string | null
  foto_local_url: string | null
  confirmacion_cliente: string | null
  updated_at: string
}

export interface PrestamoRow {
  loan_id: string
  id_solicitud: number
  fecha_activacion: string
  capital_original: number
  plazo_cuotas: number
  modalidad: string
  tasa_ea: number
  fecha_primer_pago: string | null
  estado_cobranza: string | null
  dias_mora: number
  saldo_capital_vigente: number
  saldo_mora: number
  proxima_fecha_pago: string | null
  proximo_pago_valor: number | null
  fecha_desembolso: string | null
  partner_alias: string
  client_full_name: string
}

export interface DesembolsoRow {
  id_solicitud: number
  loan_id: string
  fecha_activacion: string
  monto_desembolsar: number
  descuento_partner: number
  dias_retraso_desembolso: number | null
  fecha_desembolso_aprox: string
  fecha_desembolso_real: string | null
  estado_desembolso: string
  tiene_gm_desembolso: boolean
  comprobante_url: string | null
  updated_at: string
}

export interface PagoRow {
  payment_id: string
  loan_id: string
  fecha_pago: string
  valor: number
  tipo_pago: string
  abono_capital: number
  abono_interes_corriente: number
  abono_interes_mora: number
  abono_comision: number
  abono_iva: number
  medio_pago_raw: string
  medio_pago_normalizado: string
}

export interface DemoDb {
  version: number
  generado_el: string // yyyy-mm-dd: la data se regenera cada día para que las fechas sigan "vivas"
  siguiente_loan: number
  partners: PartnerRow[]
  solicitudes: SolicitudRow[]
  prestamos: PrestamoRow[]
  desembolsos: DesembolsoRow[]
  pagos: PagoRow[]
}
