import { useState } from 'react'
import { ExternalLink, UserX } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { FunnelItem } from '../../types/funnel'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

interface AccionesEtapaProps {
  item: FunnelItem
  onMarcarDesistio: () => void
  onActivar: () => void
  onMarcarDesembolsado: () => void
  onReenviarMensajes: () => Promise<void>
}

export function AccionesEtapa({
  item,
  onMarcarDesistio,
  onActivar,
  onMarcarDesembolsado,
  onReenviarMensajes,
}: AccionesEtapaProps) {
  const [confirmando, setConfirmando] = useState(false)
  const [reenviando, setReenviando] = useState(false)
  const navigate = useNavigate()
  const acciones = item.acciones_disponibles
  const campos = item.campos_etapa

  return (
    <td className="px-3 py-2">
      <div className="flex items-center gap-2">
        {acciones.includes('ver_link_firma_contrato') && campos.url_firma_contrato != null && (
          <a
            href={campos.url_firma_contrato as string}
            target="_blank"
            rel="noreferrer"
            title="Ver link de firma de contrato"
            className="text-tertiary-600 hover:text-tertiary-700"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        )}
        {acciones.includes('ver_link_gm') && campos.enlace_gm != null && (
          <a
            href={campos.enlace_gm as string}
            target="_blank"
            rel="noreferrer"
            title="Ver link de firma de GM"
            className="text-tertiary-600 hover:text-tertiary-700"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        )}
        {acciones.includes('activar') && (
          <Button variant="outline" className="px-2 py-1 text-xs" onClick={onActivar}>
            Activar
          </Button>
        )}
        {acciones.includes('reenviar_mensajes') && (
          <Button
            variant="ghost"
            className="px-2 py-1 text-xs"
            disabled={reenviando}
            onClick={async () => {
              setReenviando(true)
              try {
                await onReenviarMensajes()
              } finally {
                setReenviando(false)
              }
            }}
          >
            {reenviando ? 'Enviando...' : 'Reenviar mensajes'}
          </Button>
        )}
        {acciones.includes('marcar_desembolsado') && (
          <Button variant="outline" className="px-2 py-1 text-xs" onClick={onMarcarDesembolsado}>
            Marcar desembolsado
          </Button>
        )}
        {acciones.includes('ver_detalle') && item.loan_id && (
          <Button
            variant="ghost"
            className="px-2 py-1 text-xs"
            onClick={() => navigate(`/prestamo/${item.loan_id}`)}
          >
            Ver detalle
          </Button>
        )}
        {acciones.includes('marcar_desistio') && (
          <button
            title="Marcar como desistido"
            onClick={() => setConfirmando(true)}
            className="text-dark-300 hover:text-error-600"
          >
            <UserX className="h-4 w-4" />
          </button>
        )}
      </div>

      <Modal
        open={confirmando}
        title="¿Marcar como desistido?"
        danger
        confirmLabel="Sí, marcar"
        onCancel={() => setConfirmando(false)}
        onConfirm={() => {
          setConfirmando(false)
          onMarcarDesistio()
        }}
      >
        {item.nombre_razon_social} saldrá del funnel activo. Esta acción se puede revertir
        editando el campo manualmente.
      </Modal>
    </td>
  )
}
