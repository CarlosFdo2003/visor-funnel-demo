import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import clsx from 'clsx'
import { Compass } from 'lucide-react'
import { EtapaTabs } from '../components/funnel/EtapaTabs'
import { FunnelTour, tourYaVisto } from '../components/funnel/FunnelTour'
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

  // Guided tour: starts automatically on the first visit, can be replayed.
  const [pasoTour, setPasoTour] = useState<number | null>(null)
  const [resaltada, setResaltada] = useState<number | 'todas' | null>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const tabs = useRef(new Map<number, HTMLAnchorElement>())
  const registrarTab = useCallback((n: number, el: HTMLAnchorElement | null) => {
    if (el) tabs.current.set(n, el)
    else tabs.current.delete(n)
  }, [])

  useEffect(() => {
    if (tourYaVisto()) return
    const t = window.setTimeout(() => setPasoTour(0), 450)
    return () => window.clearTimeout(t)
  }, [])

  const items = useMemo(() => {
    if (!data) return []
    if (etapa !== 8 || !estadoCobranza) return data.items
    return data.items.filter((item) => item.campos_etapa.estado_cobranza === estadoCobranza)
  }, [data, etapa, estadoCobranza])

  return (
    <div className="space-y-4">
      <div ref={wrapperRef} className={clsx('relative', pasoTour != null && 'z-50')}>
        {/* Above the tour backdrop (z-40) so the tabs stay lit while the rest dims. */}
        <div className="relative z-[45]">
          <EtapaTabs
            activa={etapa}
            enTour={pasoTour != null}
            resaltada={resaltada}
            scrollRef={scrollRef}
            registrarTab={registrarTab}
          />
        </div>
        {pasoTour != null && (
          <FunnelTour
            paso={pasoTour}
            setPaso={setPasoTour}
            onResaltar={setResaltada}
            wrapperRef={wrapperRef}
            scrollRef={scrollRef}
            tabs={tabs}
          />
        )}
      </div>

      {EXPLICACION_ETAPA[etapa] && (
        <PanelRiesgo key={etapa} clave={`etapa-${etapa}`} explicacion={EXPLICACION_ETAPA[etapa]} />
      )}

      {data && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-dark-950">{data.etiqueta}</h2>
            <p className="text-sm text-dark-400">Owner: {data.responsable}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setPasoTour(0)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-dark-200 bg-white px-3 py-1.5 text-sm font-medium text-dark-600 transition-colors hover:border-primary-400 hover:text-primary-700"
            >
              <Compass className="h-4 w-4" />
              How it works
            </button>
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
            <div className="w-full sm:w-64">
              <SearchBar placeholder="Name, ID number or application ID..." onSearch={setSearch} />
            </div>
          </div>
        </div>
      )}

      {isLoading && <LoadingSpinner label="Loading stage..." />}
      {error && <p className="text-error-600">Could not load the stage.</p>}

      {data && items.length === 0 && (
        <p className="py-12 text-center text-dark-400">
          {estadoCobranza ? 'No applications with that status.' : 'No applications in this stage.'}
        </p>
      )}

      {data && items.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-dark-100 bg-white">
          <table className="w-full text-left">
            <thead className="border-b border-dark-100 bg-dark-50 text-xs font-semibold uppercase text-dark-400">
              <tr>
                <th className="px-3 py-2">ID</th>
                <th className="px-3 py-2">Client</th>
                <th className="px-3 py-2">ID number</th>
                <th className="px-3 py-2">Partner</th>
                <th className="px-3 py-2">LOAN ID</th>
                <th className="px-3 py-2">Sales rep</th>
                <th className="px-3 py-2">Details</th>
                <th className="px-3 py-2">Actions</th>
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
