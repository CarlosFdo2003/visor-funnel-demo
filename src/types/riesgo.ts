export interface Riesgo {
  id_solicitud: number
  loan_id: string | null
  nombre_razon_social: string
  partner_id: number
  partner_alias: string
  vendedor: string | null
  contacto_vendedor: string | null
  tipo_riesgo: string
  descripcion: string
  etapa_saltada: string
  responsable_notificar: string
  detectado_en: string
  es_legacy: boolean
}

export interface RiesgosResponse {
  total: number
  items: Riesgo[]
}
