import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import { LoadingSpinner } from '../components/common/LoadingSpinner'
import { KpiCard } from '../components/stats/KpiCard'
import { TablaPartners } from '../components/stats/TablaPartners'
import { GraficoDesembolsos } from '../components/stats/GraficoDesembolsos'
import { formatCurrency } from '../lib/format'
import { PanelRiesgo } from '../components/demo/PanelRiesgo'
import { EXPLICACION_STATS } from '../demo/explicaciones'

export function Stats() {
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [agruparPorAlias, setAgruparPorAlias] = useState(false)

  const { data, isLoading, error } = useQuery({
    queryKey: ['stats', desde, hasta, agruparPorAlias],
    queryFn: () =>
      api.stats.partners({
        desde: desde || undefined,
        hasta: hasta || undefined,
        agruparPorAlias,
      }),
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl font-bold text-dark-950">Stats</h1>
        <div className="flex items-end gap-3">
          <div>
            <label className="mb-1 block text-xs text-dark-400">Desde</label>
            <input
              type="date"
              value={desde}
              onChange={(e) => setDesde(e.target.value)}
              className="rounded-lg border border-dark-200 px-2 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-dark-400">Hasta</label>
            <input
              type="date"
              value={hasta}
              onChange={(e) => setHasta(e.target.value)}
              className="rounded-lg border border-dark-200 px-2 py-1.5 text-sm"
            />
          </div>
          <label className="flex items-center gap-2 pb-1.5 text-sm text-dark-500">
            <input
              type="checkbox"
              checked={agruparPorAlias}
              onChange={(e) => setAgruparPorAlias(e.target.checked)}
              className="rounded border-dark-300"
            />
            Agrupar por alias
          </label>
        </div>
      </div>

      <PanelRiesgo clave="stats" explicacion={EXPLICACION_STATS} />

      {isLoading && <LoadingSpinner label="Cargando stats..." />}
      {error && <p className="text-error-600">No se pudieron cargar las estadísticas.</p>}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <KpiCard label="Total desembolsado" value={formatCurrency(data.kpis.total_desembolsado)} />
            <KpiCard
              label="Préstamos activos"
              value={String(data.kpis.prestamos_activos)}
              accent="tertiary"
            />
            <KpiCard
              label="Cartera en mora"
              value={formatCurrency(data.kpis.cartera_en_mora)}
              accent="warning"
            />
            <KpiCard label="Total en mora" value={String(data.kpis.total_en_mora)} accent="warning" />
          </div>

          <GraficoDesembolsos partners={data.partners} />
          <TablaPartners partners={data.partners} />
        </>
      )}
    </div>
  )
}
