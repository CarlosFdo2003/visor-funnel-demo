import type { FunnelItem } from '../../types/funnel'

export function ColumnasBase({ item }: { item: FunnelItem }) {
  return (
    <>
      <td className="px-3 py-2 text-sm text-dark-500">{item.id_solicitud}</td>
      <td className="px-3 py-2 text-sm font-medium text-dark-950">{item.nombre_razon_social}</td>
      <td className="px-3 py-2 text-sm text-dark-500">
        {item.numero_documento} <span className="text-dark-300">({item.tipo_documento})</span>
      </td>
      <td className="px-3 py-2 text-sm text-dark-500" title={item.partner_alias ?? undefined}>
        {item.partner_alias}
      </td>
      <td className="px-3 py-2 text-sm text-dark-500">{item.loan_id ?? '—'}</td>
    </>
  )
}
