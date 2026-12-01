import { NavLink } from 'react-router-dom'
import clsx from 'clsx'
import { ETAPAS, ETAPA_ETIQUETAS } from '../../lib/constants'

const CHEVRON =
  'polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%, 12px 50%)'

export function EtapaTabs({ activa }: { activa: number }) {
  return (
    <div
      className="flex gap-1 overflow-x-auto rounded-xl p-1.5"
      style={{ background: 'linear-gradient(90deg, #22C55E, #10B981, #06B6D4)' }}
    >
      {ETAPAS.map((etapa) => (
        <NavLink
          key={etapa}
          to={`/funnel/${etapa}`}
          style={{ clipPath: CHEVRON }}
          className={clsx(
            'shrink-0 whitespace-nowrap px-5 py-2.5 text-sm font-semibold transition-all duration-200',
            etapa === activa
              ? 'bg-transparent text-white'
              : 'bg-white/65 text-dark-600 hover:bg-white/25 hover:text-dark-950',
          )}
        >
          {etapa}. {ETAPA_ETIQUETAS[etapa]}
        </NavLink>
      ))}
    </div>
  )
}
