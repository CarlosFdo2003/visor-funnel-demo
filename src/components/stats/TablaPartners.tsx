import type { PartnerStats } from '../../types/stats'
import { formatCurrency } from '../../lib/format'

export function TablaPartners({ partners }: { partners: PartnerStats[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-dark-100 bg-white">
      <table className="w-full text-left">
        <thead className="border-b border-dark-100 bg-dark-50 text-xs font-semibold uppercase text-dark-400">
          <tr>
            <th className="px-3 py-2">Partner</th>
            <th className="px-3 py-2">Comentario</th>
            <th className="px-3 py-2 text-right">Desembolsado</th>
            <th className="px-3 py-2 text-right">Préstamos</th>
            <th className="px-3 py-2 text-right">En mora</th>
            <th className="px-3 py-2 text-right">Saldo mora</th>
            <th className="px-3 py-2 text-right">Al día</th>
          </tr>
        </thead>
        <tbody>
          {partners.map((p) => (
            <tr key={`${p.partner_id ?? 'grouped'}-${p.alias}`} className="border-b border-dark-50">
              <td className="px-3 py-2 text-sm font-medium text-dark-950">
                {p.alias}
                <div className="text-xs text-dark-400">{p.razon_social}</div>
              </td>
              <td className="px-3 py-2 text-sm text-dark-500">{p.comentarios ?? '—'}</td>
              <td className="px-3 py-2 text-right text-sm font-medium text-primary-600">
                {formatCurrency(p.total_desembolsado)}
              </td>
              <td className="px-3 py-2 text-right text-sm text-dark-500">
                {p.prestamos_desembolsados}
              </td>
              <td className="px-3 py-2 text-right text-sm text-error-600">{p.prestamos_en_mora}</td>
              <td className="px-3 py-2 text-right text-sm text-error-600">
                {formatCurrency(p.saldo_total_mora)}
              </td>
              <td className="px-3 py-2 text-right text-sm text-dark-500">{p.prestamos_al_dia}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
