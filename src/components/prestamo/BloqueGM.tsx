import { ExternalLink } from 'lucide-react'
import { formatDateTime } from '../../lib/format'

interface BloqueGMProps {
  enlaceGm: string | null
  gmFirmadaUrl: string | null
  timestampGm: string | null
}

export function BloqueGM({ enlaceGm, gmFirmadaUrl, timestampGm }: BloqueGMProps) {
  return (
    <div className="rounded-xl border border-dark-100 bg-white p-4">
      <h3 className="mb-3 text-sm font-semibold text-dark-950">Collateral agreement</h3>
      <dl className="space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-dark-400">Signing link</dt>
          <dd>
            {enlaceGm ? (
              <a
                href={enlaceGm}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-tertiary-600 hover:text-tertiary-700"
              >
                View <ExternalLink className="h-3 w-3" />
              </a>
            ) : (
              <span className="text-dark-300">—</span>
            )}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-dark-400">Signed agreement</dt>
          <dd>
            {gmFirmadaUrl ? (
              <a
                href={gmFirmadaUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-primary-600 hover:text-primary-700"
              >
                View <ExternalLink className="h-3 w-3" />
              </a>
            ) : (
              <span className="text-warning-600">Unsigned</span>
            )}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-dark-400">Signed on</dt>
          <dd className="text-dark-950">{formatDateTime(timestampGm)}</dd>
        </div>
      </dl>
    </div>
  )
}
