import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { PartnerStats } from '../../types/stats'
import { formatCurrency } from '../../lib/format'

function TooltipContent({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ payload: PartnerStats }>
}) {
  if (!active || !payload?.length) return null
  const partner = payload[0].payload
  return (
    <div className="rounded-lg border border-dark-100 bg-white px-3 py-2 text-sm shadow-lg">
      <div className="font-semibold text-dark-950">{partner.alias}</div>
      {partner.comentarios && (
        // Un mismo alias puede repetirse (ej. MLS = 3 partner_id distintos, §4.6) --
        // el comentario es lo único que distingue cuál línea de negocio es cuál.
        <div className="text-xs text-dark-400">{partner.comentarios}</div>
      )}
      <div className="text-primary-600">{formatCurrency(partner.total_desembolsado)}</div>
    </div>
  )
}

export function GraficoDesembolsos({ partners }: { partners: PartnerStats[] }) {
  const data = partners
    .slice()
    .sort((a, b) => b.total_desembolsado - a.total_desembolsado)

  return (
    <div className="rounded-xl border border-dark-100 bg-white p-4">
      <h3 className="mb-4 text-sm font-semibold text-dark-950">Desembolsado por partner</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
          <CartesianGrid vertical={false} stroke="#E2E8F0" strokeWidth={1} />
          <XAxis
            dataKey="alias"
            tick={{ fontSize: 12, fill: '#64748B' }}
            axisLine={{ stroke: '#E2E8F0' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value: number) => `${Math.round(value / 1_000_000)}M`}
          />
          <Tooltip content={<TooltipContent />} cursor={{ fill: '#F1F5F9' }} />
          <Bar dataKey="total_desembolsado" fill="#22C55E" radius={[4, 4, 0, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
