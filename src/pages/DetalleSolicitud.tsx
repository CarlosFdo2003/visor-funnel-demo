import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import { LoadingSpinner } from '../components/common/LoadingSpinner'
import { DetalleContenido } from '../components/prestamo/DetalleContenido'
import { PanelRiesgo } from '../components/demo/PanelRiesgo'
import { EXPLICACION_DETALLE } from '../demo/explicaciones'

export function DetalleSolicitud() {
  const { idSolicitud } = useParams<{ idSolicitud: string }>()

  const { data, isLoading, error } = useQuery({
    queryKey: ['solicitud-detalle', idSolicitud],
    queryFn: () => api.solicitudes.detalle(Number(idSolicitud)),
    enabled: !!idSolicitud,
  })

  if (isLoading) return <LoadingSpinner label="Loading application..." />
  if (error || !data) return <p className="text-error-600">Could not load the application.</p>

  return (
    <div className="space-y-4">
      <PanelRiesgo clave="detalle" explicacion={EXPLICACION_DETALLE} />
      <DetalleContenido data={data} />
    </div>
  )
}
