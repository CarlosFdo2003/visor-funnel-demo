import { ExternalLink } from 'lucide-react'
import { formatDateTime } from '../../lib/format'

interface BloqueContratoProps {
  urlFirmaContrato: string | null
  urlContratoFirmado: string | null
  timestampFirma: string | null
}

export function BloqueContrato({
  urlFirmaContrato,
  urlContratoFirmado,
  timestampFirma,
}: BloqueContratoProps) {
  return (
    <div className="rounded-xl border border-dark-100 bg-white p-4">
      <h3 className="mb-3 text-sm font-semibold text-dark-950">Contrato</h3>
      <dl className="space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-dark-400">Link para firmar</dt>
          <dd>
            {urlFirmaContrato ? (
              <a
                href={urlFirmaContrato}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-tertiary-600 hover:text-tertiary-700"
              >
                Ver <ExternalLink className="h-3 w-3" />
              </a>
            ) : (
              <span className="text-dark-300">—</span>
            )}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-dark-400">Contrato firmado</dt>
          <dd>
            {urlContratoFirmado ? (
              <a
                href={urlContratoFirmado}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-primary-600 hover:text-primary-700"
              >
                Ver <ExternalLink className="h-3 w-3" />
              </a>
            ) : (
              <span className="text-dark-300">Pendiente</span>
            )}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-dark-400">Fecha de firma</dt>
          <dd className="text-dark-950">{formatDateTime(timestampFirma)}</dd>
        </div>
      </dl>
    </div>
  )
}
