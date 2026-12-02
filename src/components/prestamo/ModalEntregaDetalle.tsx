import { ExternalLink, X } from 'lucide-react'
import { formatCurrency } from '../../lib/format'

interface ModalEntregaDetalleProps {
  open: boolean
  onClose: () => void
  titulo: string
  imagenUrl: string
  tieneGm: boolean
  gmFirmadaUrl: string | null
  maquinaTipoBien: string | null
  maquinaReferencia: string | null
  maquinaSerie: string | null
  maquinaValor: number | null
}

// Popup del checklist de entrega: muestra la imagen/acta clickeada sin sacar
// al usuario de la vista, con el estado de GM y la data de máquina al lado --
// para verificar de un vistazo que lo entregado coincide con lo registrado.
export function ModalEntregaDetalle({
  open,
  onClose,
  titulo,
  imagenUrl,
  tieneGm,
  gmFirmadaUrl,
  maquinaTipoBien,
  maquinaReferencia,
  maquinaSerie,
  maquinaValor,
}: ModalEntregaDetalleProps) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="grid w-full max-w-3xl grid-cols-1 gap-5 rounded-xl bg-white p-5 shadow-xl md:grid-cols-[3fr_2fr]"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-dark-950">{titulo}</h3>
            <button
              onClick={onClose}
              title="Close"
              className="text-dark-300 hover:text-dark-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <img
            src={imagenUrl}
            alt={titulo}
            className="max-h-[55vh] w-full rounded-lg border border-dark-100 object-contain"
          />
          <a
            href={imagenUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 flex items-center gap-1 text-xs text-tertiary-600 hover:text-tertiary-700"
          >
            Open in new tab <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <div className="space-y-4 text-sm">
          <div>
            <h4 className="mb-1.5 text-xs font-semibold uppercase text-dark-400">
              Collateral
            </h4>
            {tieneGm ? (
              <span className={gmFirmadaUrl ? 'text-primary-600' : 'text-error-600'}>
                {gmFirmadaUrl ? 'Signed' : 'Unsigned'}
              </span>
            ) : (
              <span className="text-dark-400">No collateral required</span>
            )}
          </div>

          <div>
            <h4 className="mb-1.5 text-xs font-semibold uppercase text-dark-400">Machine data</h4>
            <dl className="space-y-1.5">
              <div className="flex justify-between gap-2">
                <dt className="text-dark-400">Asset type</dt>
                <dd className="text-right text-dark-950">{maquinaTipoBien || '—'}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-dark-400">Model</dt>
                <dd className="text-right text-dark-950">{maquinaReferencia || '—'}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-dark-400">Serial no.</dt>
                <dd className="text-right text-dark-950">{maquinaSerie || '—'}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-dark-400">Market value</dt>
                <dd className="text-right text-dark-950">{formatCurrency(maquinaValor)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  )
}
