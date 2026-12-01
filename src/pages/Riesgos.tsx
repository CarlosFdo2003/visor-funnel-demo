import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { LoadingSpinner } from '../components/common/LoadingSpinner'
import { Badge } from '../components/ui/Badge'
import { TIPO_RIESGO_ETIQUETAS } from '../lib/constants'
import { formatDateTime } from '../lib/format'
import { PanelRiesgo } from '../components/demo/PanelRiesgo'
import { DESCRIPCION_TIPO_RIESGO, EXPLICACION_RIESGOS } from '../demo/explicaciones'

export function Riesgos() {
  const [ocultarLegacy, setOcultarLegacy] = useState(false)
  const navigate = useNavigate()

  const { data, isLoading, error } = useQuery({
    queryKey: ['riesgos', ocultarLegacy],
    queryFn: () => api.riesgos.get({ ocultarLegacy }),
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-dark-950">Riesgos</h1>
        <label className="flex items-center gap-2 text-sm text-dark-500">
          <input
            type="checkbox"
            checked={ocultarLegacy}
            onChange={(e) => setOcultarLegacy(e.target.checked)}
            className="rounded border-dark-300"
          />
          Ocultar legacy pre-migración
        </label>
      </div>

      <PanelRiesgo clave="riesgos" explicacion={EXPLICACION_RIESGOS} />

      <details className="group rounded-xl border border-dark-100 bg-white px-4 py-2 text-sm">
        <summary className="cursor-pointer select-none py-1 font-medium text-dark-700">
          Ver las 7 reglas de detección
        </summary>
        <dl className="grid gap-x-6 gap-y-2 py-2 md:grid-cols-2">
          {Object.entries(DESCRIPCION_TIPO_RIESGO).map(([tipo, desc]) => (
            <div key={tipo}>
              <dt className="font-semibold text-dark-950">{TIPO_RIESGO_ETIQUETAS[tipo]}</dt>
              <dd className="text-dark-500">{desc}</dd>
            </div>
          ))}
        </dl>
      </details>

      {isLoading && <LoadingSpinner label="Cargando riesgos..." />}
      {error && <p className="text-error-600">No se pudieron cargar los riesgos.</p>}

      {data && (
        <div className="overflow-x-auto rounded-xl border border-dark-100 bg-white">
          <table className="w-full text-left">
            <thead className="border-b border-dark-100 bg-dark-50 text-xs font-semibold uppercase text-dark-400">
              <tr>
                <th className="px-3 py-2">ID</th>
                <th className="px-3 py-2">Nombre</th>
                <th className="px-3 py-2">Partner</th>
                <th className="px-3 py-2">Tipo de riesgo</th>
                <th className="px-3 py-2">Descripción</th>
                <th className="px-3 py-2">Responsable</th>
                <th className="px-3 py-2">Detectado</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((r, i) => (
                <tr
                  key={`${r.id_solicitud}-${r.tipo_riesgo}-${i}`}
                  onClick={() => (r.loan_id ? navigate(`/prestamo/${r.loan_id}`) : undefined)}
                  className="cursor-pointer border-b border-dark-50 hover:bg-dark-50/50"
                >
                  <td className="px-3 py-2 text-sm text-dark-500">{r.id_solicitud}</td>
                  <td className="px-3 py-2 text-sm font-medium text-dark-950">
                    {r.nombre_razon_social}
                  </td>
                  <td className="px-3 py-2 text-sm text-dark-500">{r.partner_alias}</td>
                  <td className="px-3 py-2">
                    <span title={DESCRIPCION_TIPO_RIESGO[r.tipo_riesgo]}>
                    <Badge
                      className={
                        r.tipo_riesgo === 'desembolsado_sin_gm_firmada' ||
                        r.tipo_riesgo === 'cliente_niega_recepcion'
                          ? 'bg-error-600 text-white'
                          : r.tipo_riesgo === 'desembolso_vencido_pendiente'
                            ? 'bg-warning-100 text-warning-600'
                            : 'bg-error-100 text-error-600'
                      }
                    >
                      {TIPO_RIESGO_ETIQUETAS[r.tipo_riesgo] ?? r.tipo_riesgo}
                    </Badge>
                    </span>
                    {r.es_legacy && (
                      <Badge className="ml-1 bg-dark-100 text-dark-500">legacy</Badge>
                    )}
                  </td>
                  <td className="px-3 py-2 text-sm text-dark-500">{r.descripcion}</td>
                  <td className="px-3 py-2 text-sm text-dark-500">{r.responsable_notificar}</td>
                  <td className="px-3 py-2 text-xs text-dark-400">
                    {formatDateTime(r.detectado_en)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.items.length === 0 && (
            <p className="py-12 text-center text-dark-400">Sin riesgos activos.</p>
          )}
        </div>
      )}
    </div>
  )
}
