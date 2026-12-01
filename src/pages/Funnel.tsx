import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import clsx from 'clsx'
import { EtapaTabs } from '../components/funnel/EtapaTabs'
import { SolicitudRow } from '../components/funnel/SolicitudRow'
import { SearchBar } from '../components/common/SearchBar'
import { LoadingSpinner } from '../components/common/LoadingSpinner'
import { useFunnel } from '../hooks/useFunnel'
import { ESTADO_COBRANZA_COLOR } from '../lib/constants'
import { PanelRiesgo } from '../components/demo/PanelRiesgo'
import { EXPLICACION_ETAPA } from '../demo/explicaciones'

const ESTADOS_COBRANZA = Object.keys(ESTADO_COBRANZA_COLOR)

export function Funnel() {
  const { etapa: etapaParam } = useParams<{ etapa: string }>()
  const etapa = Number(etapaParam) || 1
  const [search, setSearch] = useState('')
  const [estadoCobranza, setEstadoCobranza] = useState<string | null>(null)

  const { data, isLoading, error } = useFunnel(etapa, { search: search || undefined })

  useEffect(() => setEstadoCobranza(null), [etapa])

  const items = useMemo(() => {
    if (!data) return []
    if (etapa !== 8 || !estadoCobranza) return data.items
    return data.items.filter((item) => item.campos_etapa.estado_cobranza === estadoCobranza)
  }, [data, etapa, estadoCobranza])

  return (
    <div className="space-y-4">
      <EtapaTabs activa={etapa} />

      {EXPLICACION_ETAPA[etapa] && (
        <PanelRiesgo key={etapa} clave={`etapa-${etapa}`} explicacion={EXPLICACION_ETAPA[etapa]} />
      )}

      {data && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-dark-950">{data.etiqueta}</h2>
            <p className="text-sm text-dark-400">Responsable: {data.responsable}</p>
          </div>
          <div className="flex items-center gap-3">
            {etapa === 8 && (
              <div className="flex items-center gap-1.5">
                {ESTADOS_COBRANZA.map((estado) => (
                  <button
                    key={estado}
                    type="button"
                    onClick={() => setEstadoCobranza((prev) => (prev === estado ? null : estado))}
                    className={clsx(
                      'rounded-full px-2.5 py-0.5 text-xs font-semibold transition-opacity',
                      ESTADO_COBRANZA_COLOR[estado],
                      estadoCobranza && estadoCobranza !== estado ? 'opacity-40' : 'opacity-100',
                    )}
                  >
                    {estado}
                  </button>
                ))}
              </div>
            )}
            <div className="w-64">
              <SearchBar placeholder="Nombre, documento o ID de solicitud..." onSearch={setSearch} />
            </div>
          </div>
        </div>
      )}

      {isLoading && <LoadingSpinner label="Cargando etapa..." />}
      {error && <p className="text-error-600">No se pudo cargar la etapa.</p>}

      {data && items.length === 0 && (
        <p className="py-12 text-center text-dark-400">
          {estadoCobranza ? 'Ninguna solicitud con ese estado.' : 'No hay solicitudes en esta etapa.'}
        </p>
      )}

      {data && items.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-dark-100 bg-white">
          <table className="w-full text-left">
            <thead className="border-b border-dark-100 bg-dark-50 text-xs font-semibold uppercase text-dark-400">
              <tr>
                <th className="px-3 py-2">ID</th>
                <th className="px-3 py-2">Nombre / Razón social</th>
                <th className="px-3 py-2">Documento</th>
                <th className="px-3 py-2">Partner</th>
                <th className="px-3 py-2">LOAN ID</th>
                <th className="px-3 py-2">Vendedor</th>
                <th className="px-3 py-2">Detalle</th>
                <th className="px-3 py-2">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <SolicitudRow key={item.id_solicitud} etapa={etapa} item={item} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
