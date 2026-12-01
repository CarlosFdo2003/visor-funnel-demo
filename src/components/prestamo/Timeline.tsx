import { Check, Circle, X } from 'lucide-react'
import clsx from 'clsx'
import type { TimelineNode } from '../../types/prestamo'
import { formatDate } from '../../lib/format'

const ESTADO_CLASSES: Record<TimelineNode['estado'], string> = {
  completado: 'bg-primary-500 text-white',
  actual: 'bg-tertiary-500 text-white ring-4 ring-tertiary-100',
  pendiente: 'bg-dark-100 text-dark-400',
  saltada: 'bg-warning-500 text-white',
}

function IconoNodo({ estado }: { estado: TimelineNode['estado'] }) {
  if (estado === 'completado') return <Check className="h-4 w-4" />
  if (estado === 'saltada') return <X className="h-4 w-4" />
  return <Circle className="h-3 w-3 fill-current" />
}

export function Timeline({ nodos }: { nodos: TimelineNode[] }) {
  return (
    <div className="flex items-start gap-1 overflow-x-auto py-4">
      {nodos.map((nodo, i) => (
        <div key={nodo.etapa} className="flex flex-1 flex-col items-center gap-2">
          <div className="flex w-full items-center">
            {i > 0 && <div className="h-0.5 flex-1 bg-dark-100" />}
            <div
              className={clsx(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                ESTADO_CLASSES[nodo.estado],
              )}
              title={nodo.estado}
            >
              <IconoNodo estado={nodo.estado} />
            </div>
            {i < nodos.length - 1 && <div className="h-0.5 flex-1 bg-dark-100" />}
          </div>
          <div className="text-center">
            <div className="text-xs font-medium text-dark-950">{nodo.etiqueta}</div>
            <div className="text-[11px] text-dark-400">{formatDate(nodo.fecha)}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
