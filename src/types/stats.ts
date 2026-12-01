export interface PartnerStats {
  partner_id: number
  razon_social: string
  alias: string
  comentarios: string | null
  total_desembolsado: number
  prestamos_desembolsados: number
  prestamos_en_mora: number
  saldo_total_mora: number
  prestamos_al_dia: number
}

export interface StatsKpis {
  total_desembolsado: number
  prestamos_activos: number
  cartera_en_mora: number
  total_en_mora: number
}

export interface StatsResponse {
  kpis: StatsKpis
  partners: PartnerStats[]
}
