import { useState } from 'react'
import { ChevronDown, ShieldCheck } from 'lucide-react'
import clsx from 'clsx'
import type { Explicacion } from '../../demo/explicaciones'

const PREFIJO = 'visor_demo_panel_'

function leerColapsado(clave: string): boolean {
  try {
    return localStorage.getItem(PREFIJO + clave) === '1'
  } catch {
    return false
  }
}

function guardarColapsado(clave: string, valor: boolean) {
  try {
    localStorage.setItem(PREFIJO + clave, valor ? '1' : '0')
  } catch {
    /* sin storage: solo vive en memoria */
  }
}

/** Tarjeta "Qué riesgo mitiga esta vista". Colapsable; recuerda el estado por vista. */
export function PanelRiesgo({ clave, explicacion }: { clave: string; explicacion: Explicacion }) {
  const [colapsado, setColapsado] = useState(() => leerColapsado(clave))

  function alternar() {
    setColapsado((prev) => {
      guardarColapsado(clave, !prev)
      return !prev
    })
  }

  return (
    <section className="overflow-hidden rounded-xl border border-primary-200 bg-gradient-to-r from-primary-50 to-white">
      <button
        type="button"
        onClick={alternar}
        aria-expanded={!colapsado}
        className="flex w-full items-center gap-3 px-4 py-3 text-left"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-500 text-white">
          <ShieldCheck className="h-4 w-4" />
        </span>
        <span className="flex-1">
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-primary-700">
            What this prevents
          </span>
          <span className="block text-sm font-semibold text-dark-950">{explicacion.titulo}</span>
        </span>
        <ChevronDown
          className={clsx('h-4 w-4 text-dark-400 transition-transform duration-200', colapsado && '-rotate-90')}
        />
      </button>
      {!colapsado && (
        <div className="-mt-1.5 grid gap-4 px-4 pb-3.5 md:grid-cols-[1.1fr_1fr] md:pl-[3.75rem]">
          <p className="text-sm font-medium leading-relaxed text-error-600">{explicacion.mitiga}</p>
          <ul className="space-y-1.5 text-sm text-dark-600">
            {explicacion.como.map((linea) => (
              <li key={linea} className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" />
                <span>{linea}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
