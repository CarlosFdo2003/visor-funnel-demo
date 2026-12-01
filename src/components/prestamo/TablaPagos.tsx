import type { Pago } from '../../types/prestamo'
import { formatCurrency, formatDate } from '../../lib/format'

export function TablaPagos({ pagos }: { pagos: Pago[] }) {
  const total = pagos.reduce((sum, p) => sum + (p.valor ?? 0), 0)

  return (
    <div className="rounded-xl border border-dark-100 bg-white p-4">
      <h3 className="mb-3 text-sm font-semibold text-dark-950">Pagos</h3>
      {pagos.length === 0 ? (
        <p className="text-sm text-dark-400">Sin pagos registrados todavía.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-dark-400">
              <tr>
                <th className="py-1.5">Fecha</th>
                <th className="py-1.5">Tipo</th>
                <th className="py-1.5">Medio</th>
                <th className="py-1.5 text-right">Valor</th>
              </tr>
            </thead>
            <tbody>
              {pagos.map((pago) => (
                <tr key={pago.payment_id} className="border-t border-dark-50">
                  <td className="py-1.5 text-dark-500">{formatDate(pago.fecha_pago)}</td>
                  <td className="py-1.5 text-dark-500">{pago.tipo_pago}</td>
                  <td className="py-1.5 text-dark-500">{pago.medio_pago_normalizado}</td>
                  <td className="py-1.5 text-right font-medium text-dark-950">
                    {formatCurrency(pago.valor)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-dark-100 font-semibold">
                <td colSpan={3} className="py-2 text-dark-950">
                  Total
                </td>
                <td className="py-2 text-right text-primary-600">{formatCurrency(total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  )
}
