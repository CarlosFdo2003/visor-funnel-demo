import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Clock, TrendingDown } from 'lucide-react'
import { api } from '../lib/api'
import { LoadingSpinner } from '../components/common/LoadingSpinner'
import { PanelRiesgo } from '../components/demo/PanelRiesgo'
import { EXPLICACION_INICIO } from '../demo/explicaciones'

export function Inicio() {
  const navigate = useNavigate()
  const { data, isLoading, error } = useQuery({
    queryKey: ['inicio'],
    queryFn: api.inicio.get,
  })

  if (isLoading) return <LoadingSpinner label="Cargando resumen..." />
  if (error || !data) return <p className="text-error-600">No se pudo cargar el resumen.</p>

  return (
    <div className="space-y-8">
      <PanelRiesgo clave="inicio" explicacion={EXPLICACION_INICIO} />
      <div>
        <h1 className="mb-4 text-2xl font-bold text-dark-950">Funnel operativo</h1>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {data.conteo_etapas.map((etapa) => (
            <button
              key={etapa.etapa_num}
              onClick={() => navigate(`/funnel/${etapa.etapa_num}`)}
              className="rounded-xl border border-dark-100 bg-white p-4 text-left transition-all hover:border-primary-400 hover:shadow-lg"
            >
              <div className="text-3xl font-bold text-primary-600">{etapa.etapa_num}</div>
              <div className="mt-1 text-sm font-semibold text-dark-950">{etapa.etiqueta}</div>
              <div className="text-xs text-dark-400">{etapa.responsable}</div>
              <div className="mt-2 text-lg font-bold text-dark-950">{etapa.total}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <button
          onClick={() => navigate('/riesgos')}
          className="flex items-center gap-3 rounded-xl border border-dark-100 bg-white p-4 text-left hover:border-error-400 hover:shadow-lg"
        >
          <AlertTriangle className="h-8 w-8 text-error-500" />
          <div>
            <div className="text-2xl font-bold text-dark-950">{data.total_riesgos}</div>
            <div className="text-sm text-dark-500">Riesgos activos</div>
          </div>
        </button>
        <div className="flex items-center gap-3 rounded-xl border border-dark-100 bg-white p-4">
          <TrendingDown className="h-8 w-8 text-warning-500" />
          <div>
            <div className="text-2xl font-bold text-dark-950">{data.total_en_mora}</div>
            <div className="text-sm text-dark-500">Préstamos en mora</div>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-dark-100 bg-white p-4">
          <Clock className="h-8 w-8 text-tertiary-500" />
          <div>
            <div className="text-2xl font-bold text-dark-950">{data.total_desembolsos_vencidos}</div>
            <div className="text-sm text-dark-500">Desembolsos vencidos</div>
          </div>
        </div>
      </div>
    </div>
  )
}
