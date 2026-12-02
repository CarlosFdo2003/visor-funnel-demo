export const ETAPAS = [1, 2, 3, 4, 5, 6, 7, 8] as const

export const ETAPA_ETIQUETAS: Record<number, string> = {
  1: 'Approval',
  2: 'Contract signing',
  3: 'Certificate',
  4: 'Machine data',
  5: 'Collateral signing',
  6: 'Activation',
  7: 'Disbursement',
  8: 'Collections',
}

// Domain values (in production these mirror the Google Sheet dropdowns).
export const ESTADO_APROBACION_OPCIONES = [
  'Pending authorization',
  'Approved - Active',
  'Approved - Signing',
  'Approved - Signed',
  'Rejected',
]

export const ACTIVAR_OPCIONES = ['Pending', 'Activated']

export const ESTADO_DESEMBOLSO_OPCIONES = ['Pending', 'Disbursed']

export const TIPO_RIESGO_ETIQUETAS: Record<string, string> = {
  activado_sin_gm_firmada: 'Collateral not signed',
  activado_sin_data_maquina: 'Missing machine data',
  activado_sin_certificado: 'Missing certificate',
  desembolso_vencido_pendiente: 'Overdue disbursement',
  loan_sin_registro_desembolso: 'Missing disbursement record',
  desembolsado_sin_gm_firmada: 'Disbursed without collateral',
  cliente_niega_recepcion: 'Client denies delivery',
}

export const ESTADO_COBRANZA_COLOR: Record<string, string> = {
  CURRENT: 'text-primary-600 bg-primary-100',
  'DUE TODAY': 'text-warning-600 bg-warning-100',
  OVERDUE: 'text-error-600 bg-error-100',
  PAID: 'text-tertiary-600 bg-tertiary-100',
}
