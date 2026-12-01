import { formatCurrency } from '../../lib/format'

interface BloqueMaquinaProps {
  tipoBien: string | null
  referencia: string | null
  serie: string | null
  valor: number | null
}

export function BloqueMaquina({ tipoBien, referencia, serie, valor }: BloqueMaquinaProps) {
  return (
    <div className="rounded-xl border border-dark-100 bg-white p-4">
      <h3 className="mb-3 text-sm font-semibold text-dark-950">Máquina</h3>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-dark-400">Tipo de bien</dt>
          <dd className="text-dark-950">{tipoBien ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-dark-400">Referencia</dt>
          <dd className="text-dark-950">{referencia ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-dark-400">Número de serie</dt>
          <dd className="text-dark-950">{serie ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-dark-400">Valor comercial</dt>
          <dd className="text-dark-950">{formatCurrency(valor)}</dd>
        </div>
      </dl>
    </div>
  )
}
