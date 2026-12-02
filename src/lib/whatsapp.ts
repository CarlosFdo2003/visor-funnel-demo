import type { FunnelItem } from '../types/funnel'

// Qué le falta a la solicitud en cada etapa, en el lenguaje que el vendedor
// entiende (no el nombre técnico de la etapa). Ver PLAN (2).md §8.7.
const ETAPA_PENDIENTE: Record<number, string> = {
  1: 'the approval of their application',
  2: 'signing the contract',
  3: 'the certificate',
  4: 'the machine details',
  5: 'signing the collateral agreement',
  6: 'activation',
  7: 'the disbursement',
  8: 'their installment payment',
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

  const pendiente = ETAPA_PENDIENTE[etapa] ?? 'a step in the process'
  const campoEnlace = ETAPA_CAMPO_ENLACE[etapa]
  const enlace = campoEnlace ? (item.campos_etapa[campoEnlace] as string | null) : null

  let mensaje = `Hi ${item.vendedor ?? ''}! Just a heads-up: ${item.nombre_razon_social ?? 'this client'} still has ${pendiente} pending.`
  if (enlace) mensaje += ` They can complete it here: ${enlace}`

  return `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`
}
