import clsx from 'clsx'
import { useQueryClient } from '@tanstack/react-query'
import type { FunnelItem } from '../../types/funnel'
import { ColumnasBase } from './ColumnasBase'
import { ColumnaVendedor } from './ColumnaVendedor'
import { EtapaEspecifica } from './EtapaEspecifica'
import { AccionesEtapa } from './AccionesEtapa'
import { usePatchSolicitud } from '../../hooks/useSolicitud'
import { api } from '../../lib/api'
import { useToast } from '../ui/Toast'

export function SolicitudRow({ etapa, item }: { etapa: number; item: FunnelItem }) {
  const patchSolicitud = usePatchSolicitud()
  const { show } = useToast()
  const queryClient = useQueryClient()

  // Addendum "Flujo de Acta de Entrega": el cliente respondió que NO recibió
  // la máquina pese a que el partner marcó la entrega -- misma contradicción
  // que dispara el riesgo `cliente_niega_recepcion`, se resalta la fila igual.
  const clienteNiegaRecepcion = item.campos_etapa.confirmacion_cliente === 'I have not received the machine'

  function handlePatchCampo(field: string, value: unknown) {
    patchSolicitud.mutate({ idSolicitud: item.id_solicitud, field, value, etapa })
  }

  async function handleMarcarDesistio() {
    patchSolicitud.mutate({
      idSolicitud: item.id_solicitud,
      field: 'proceso_activo',
      value: false,
      etapa,
    })
  }

  async function handleActivar() {
    patchSolicitud.mutate({ idSolicitud: item.id_solicitud, field: 'activar', value: 'Activated', etapa })
  }

  async function handleMarcarDesembolsado() {
    if (!item.loan_id) return
    try {
      await api.prestamos.patch(item.loan_id, 'estado_desembolso', 'Disbursed')
      show(`Disbursement for ${item.loan_id} recorded. Moved to Collections.`, 'success')
      queryClient.invalidateQueries({ queryKey: ['funnel'] })
      queryClient.invalidateQueries({ queryKey: ['inicio'] })
      queryClient.invalidateQueries({ queryKey: ['riesgos'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
    } catch {
      show('Could not mark the disbursement.', 'error')
    }
  }

  async function handleReenviarMensajes() {
    try {
      await api.solicitudes.reenviarMensajes(item.id_solicitud)
      show('Messages resent to the sales rep and the client.', 'success')
    } catch {
      show('Could not resend the messages.', 'error')
    }
  }

  return (
    <tr
      className={clsx(
        'border-b border-dark-50 hover:bg-dark-50/50',
        clienteNiegaRecepcion && 'bg-error-100/60 hover:bg-error-100',
      )}
    >
      <ColumnasBase item={item} />
      <ColumnaVendedor etapa={etapa} item={item} />
      <EtapaEspecifica etapa={etapa} item={item} onPatchCampo={handlePatchCampo} />
      <AccionesEtapa
        item={item}
        onMarcarDesistio={handleMarcarDesistio}
        onActivar={handleActivar}
        onMarcarDesembolsado={handleMarcarDesembolsado}
        onReenviarMensajes={handleReenviarMensajes}
      />
    </tr>
  )
}
