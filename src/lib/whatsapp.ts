import type { FunnelItem } from '../types/funnel'

// Qué le falta a la solicitud en cada etapa, en el lenguaje que el vendedor
// entiende (no el nombre técnico de la etapa). Ver PLAN (2).md §8.7.
const ETAPA_PENDIENTE: Record<number, string> = {
  1: 'la aprobación de su solicitud',
  2: 'la firma del contrato',
  3: 'la entrega del certificado',
  4: 'los datos de su máquina',
  5: 'la firma de su garantía mobiliaria (GM)',
  6: 'la activación',
  7: 'el desembolso',
  8: 'el pago de su cuota',
}

// Solo algunas etapas tienen un link concreto que el cliente puede abrir --
// el campo ya viene en item.campos_etapa (ver funnel_service.build_campos_etapa).
const ETAPA_CAMPO_ENLACE: Record<number, string> = {
  2: 'url_firma_contrato',
  5: 'enlace_gm',
}

export function buildWhatsappUrl(etapa: number, item: FunnelItem): string | null {
  const telefono = item.contacto_vendedor?.replace(/\D/g, '')
  if (!telefono) return null

  const pendiente = ETAPA_PENDIENTE[etapa] ?? 'un paso del proceso'
  const campoEnlace = ETAPA_CAMPO_ENLACE[etapa]
  const enlace = campoEnlace ? (item.campos_etapa[campoEnlace] as string | null) : null

  let mensaje = `¡Hola, ${item.vendedor ?? ''}! Te compartimos que ${item.nombre_razon_social ?? 'este cliente'} tiene pendiente ${pendiente}.`
  if (enlace) mensaje += ` Aquí puede completarlo: ${enlace}`

  return `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`
}
