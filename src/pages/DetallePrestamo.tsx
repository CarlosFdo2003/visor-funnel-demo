import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import { LoadingSpinner } from '../components/common/LoadingSpinner'
import { DetalleContenido } from '../components/prestamo/DetalleContenido'
import { PanelRiesgo } from '../components/demo/PanelRiesgo'
import { EXPLICACION_DETALLE } from '../demo/explicaciones'

export function DetallePrestamo() {
  const { loanId } = useParams<{ loanId: string }>()

  const { data, isLoading, error } = useQuery({
    queryKey: ['prestamo-detalle', loanId],
    queryFn: () => api.prestamos.detalle(loanId!),
    enabled: !!loanId,
  })

  if (isLoading) return <LoadingSpinner label="Cargando préstamo..." />
  if (error || !data) return <p className="text-error-600">No se pudo cargar el préstamo.</p>

  return (
    <div className="space-y-4">
      <PanelRiesgo clave="detalle" explicacion={EXPLICACION_DETALLE} />
      <DetalleContenido data={data} />
    </div>
  )
}
