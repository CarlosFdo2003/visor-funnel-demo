export type EstadoNodo = 'completado' | 'actual' | 'pendiente' | 'saltada'

export interface TimelineNode {
  etapa: number
  etiqueta: string
  estado: EstadoNodo
  fecha: string | null
}

export interface Pago {
  payment_id: string
  loan_id: string
  fecha_pago: string | null
  valor: number | null
  tipo_pago: string | null
  abono_capital: number | null
  abono_interes_corriente: number | null
  abono_interes_mora: number | null
  abono_comision: number | null
  abono_iva: number | null
  medio_pago_raw: string | null
  medio_pago_normalizado: string | null
}

export interface PrestamoDetalle {
  solicitud: Record<string, unknown>
  prestamo: Record<string, unknown> | null
  desembolso: Record<string, unknown> | null
  pagos: Pago[]
  timeline: TimelineNode[]
}
