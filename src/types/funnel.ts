export interface FunnelItem {
  id_solicitud: number
  nombre_razon_social: string | null
  tipo_documento: string | null
  numero_documento: string | null
  partner_id: number | null
  partner_alias: string | null
  loan_id: string | null
  vendedor: string | null
  contacto_vendedor: string | null
  campos_etapa: Record<string, unknown>
  acciones_disponibles: string[]
}

export interface FunnelResponse {
  etapa_num: number
  etiqueta: string
  responsable: string
  total: number
  items: FunnelItem[]
}

export interface ConteoEtapa {
  etapa_num: number
  etiqueta: string
  responsable: string
  total: number
}

export interface InicioResponse {
  conteo_etapas: ConteoEtapa[]
  total_riesgos: number
  total_en_mora: number
  total_desembolsos_vencidos: number
}
