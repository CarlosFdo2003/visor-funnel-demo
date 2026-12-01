export const ETAPAS = [1, 2, 3, 4, 5, 6, 7, 8] as const

export const ETAPA_ETIQUETAS: Record<number, string> = {
  1: 'Aprobación',
  2: 'Firma contrato',
  3: 'Certificado',
  4: 'Data máquina',
  5: 'Firma GM',
  6: 'Activación',
  7: 'Desembolso',
  8: 'Cobranza',
}

export const ESTADO_APROBACION_OPCIONES = [
  'Pendiente de autorización',
  'Aprobado - Activo',
  'Aprobado - En Firma',
  'Aprobado - Firmado',
  'Rechazado',
]

export const ACTIVAR_OPCIONES = ['Pendiente', 'Activado']

export const ESTADO_DESEMBOLSO_OPCIONES = ['Pendiente', 'Desembolsado']

export const TIPO_RIESGO_ETIQUETAS: Record<string, string> = {
  activado_sin_gm_firmada: 'GM sin firmar',
  activado_sin_data_maquina: 'Falta data de máquina',
  activado_sin_certificado: 'Falta certificado',
  desembolso_vencido_pendiente: 'Desembolso vencido',
  loan_sin_registro_desembolso: 'Falta registro de desembolso',
  desembolsado_sin_gm_firmada: 'Desembolsado sin GM',
  cliente_niega_recepcion: 'Cliente niega recepción',
}

export const ESTADO_COBRANZA_COLOR: Record<string, string> = {
  'AL DÍA': 'text-primary-600 bg-primary-100',
  'VENCE HOY': 'text-warning-600 bg-warning-100',
  'EN MORA': 'text-error-600 bg-error-100',
  PAGADO: 'text-tertiary-600 bg-tertiary-100',
}
