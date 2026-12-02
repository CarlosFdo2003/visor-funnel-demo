import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import clsx from 'clsx'
import { ETAPA_ETIQUETAS } from '../../lib/constants'
import { TOUR_ETAPA } from '../../demo/explicaciones'

const TOUR_KEY = 'visor_demo_tour_funnel'
const ULTIMO = 9 // 0 = intro, 1..8 = stages, 9 = closing step
const ANCHO_CARD = 340

export function tourYaVisto(): boolean {
  try {
    return localStorage.getItem(TOUR_KEY) === 'done'
  } catch {
    return false
  }
}

function marcarVisto() {
  try {
    localStorage.setItem(TOUR_KEY, 'done')
  } catch {
    /* no storage: the tour will just show up again next time */
  }
}

function prefiereMenosMovimiento() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

interface FunnelTourProps {
  paso: number
  setPaso: (paso: number | null) => void
  /** Stage the tour is highlighting; the parent passes it to EtapaTabs. */
  onResaltar: (r: number | 'todas' | null) => void
  wrapperRef: RefObject<HTMLDivElement | null>
  scrollRef: RefObject<HTMLDivElement | null>
  tabs: RefObject<Map<number, HTMLAnchorElement>>
}

/**
 * Guided tour of the Funnel tabs. The tabs are not self-explanatory: each one is
 * a stage in a loan's life, and the user needs to know they can click through
 * them. Step 0 runs a "sweep" (stages light up left → right, like a loan moving
 * through the funnel), then one callout per stage anchored to its tab.
 */
export function FunnelTour({ paso, setPaso, onResaltar, wrapperRef, scrollRef, tabs }: FunnelTourProps) {
  const [pos, setPos] = useState<{ card: number; flecha: number | null; ancho: number }>({ card: 0, flecha: null, ancho: ANCHO_CARD })
  const [sweep, setSweep] = useState<number | null>(null)
  const botonRef = useRef<HTMLButtonElement>(null)
  const reducido = prefiereMenosMovimiento()

  const cerrar = useCallback(() => {
    marcarVisto()
    onResaltar(null)
    setPaso(null)
  }, [onResaltar, setPaso])

  const ir = useCallback((n: number) => setPaso(Math.max(0, Math.min(ULTIMO, n))), [setPaso])

  // Intro sweep: the stages light up one after another, on a loop.
  useEffect(() => {
    if (paso !== 0) {
      setSweep(null)
      return
    }
    if (reducido) {
      setSweep(null)
      return
    }
    let i = 0
    let timer: number
    const tick = () => {
      i = i >= 8 ? 1 : i + 1
      setSweep(i)
      timer = window.setTimeout(tick, i === 8 ? 1100 : 230)
    }
    timer = window.setTimeout(tick, 350)
    return () => window.clearTimeout(timer)
  }, [paso, reducido])

  // What the tabs should highlight.
  useEffect(() => {
    if (paso === 0) onResaltar(reducido ? 'todas' : sweep)
    else if (paso === ULTIMO) onResaltar('todas')
    else onResaltar(paso)
  }, [paso, sweep, reducido, onResaltar])

  // Bring the current stage's tab into view (the tabs scroll on narrow screens).
  useEffect(() => {
    if (paso >= 1 && paso <= 8) {
      tabs.current?.get(paso)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reducido ? 'auto' : 'smooth' })
    } else if (paso === 0) {
      scrollRef.current?.scrollTo({ left: 0 })
    }
  }, [paso, tabs, scrollRef, reducido])

  // Position the card (and its arrow) under the highlighted tab.
  const medir = useCallback(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return
    const wr = wrapper.getBoundingClientRect()
    const ancho = Math.min(ANCHO_CARD, wr.width - 8)
    const tab = paso >= 1 && paso <= 8 ? tabs.current?.get(paso) : null
    if (!tab) {
      setPos({ card: (wr.width - ancho) / 2, flecha: null, ancho })
      return
    }
    const tr = tab.getBoundingClientRect()
    const centro = Math.max(16, Math.min(wr.width - 16, tr.left - wr.left + tr.width / 2))
    const card = Math.max(0, Math.min(wr.width - ancho, centro - ancho / 2))
    setPos({ card, flecha: centro - card, ancho })
  }, [paso, tabs, wrapperRef])

  useLayoutEffect(() => {
    medir()
    const scroller = scrollRef.current
    window.addEventListener('resize', medir)
    scroller?.addEventListener('scroll', medir, { passive: true })
    return () => {
      window.removeEventListener('resize', medir)
      scroller?.removeEventListener('scroll', medir)
    }
  }, [medir, scrollRef])

  // Keyboard: ← → to navigate, Esc to close.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cerrar()
      else if (e.key === 'ArrowRight') ir(paso + 1)
      else if (e.key === 'ArrowLeft') ir(paso - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [paso, cerrar, ir])

  useEffect(() => {
    botonRef.current?.focus({ preventScroll: true })
  }, [paso])

  const esEtapa = paso >= 1 && paso <= 8
  const info = esEtapa ? TOUR_ETAPA[paso] : null

  return (
    <>
      <div className="tour-fade fixed inset-0 z-40 bg-dark-950/55" aria-hidden onClick={cerrar} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Funnel tour"
        className="absolute top-full z-50 mt-3 transition-[left] duration-300 ease-out motion-reduce:transition-none"
        style={{ left: pos.card, width: pos.ancho }}
      >
        {pos.flecha != null && (
          <span
            aria-hidden
            className="absolute -top-1.5 h-3 w-3 rotate-45 rounded-[2px] bg-white transition-[left] duration-300 ease-out motion-reduce:transition-none"
            style={{ left: pos.flecha - 6 }}
          />
        )}
        <div key={paso} className="tour-card relative rounded-xl bg-white p-4 shadow-2xl ring-1 ring-dark-950/5">
          <button
            type="button"
            onClick={cerrar}
            aria-label="Skip tour"
            className="absolute right-2.5 top-2.5 rounded-md p-1 text-dark-300 hover:bg-dark-50 hover:text-dark-600"
          >
            <X className="h-4 w-4" />
          </button>

          {paso === 0 && (
            <>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-primary-700">How the funnel works</p>
              <h3 className="mt-1 pr-6 text-base font-bold text-dark-950">Every tab is a stage in a loan’s life</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-dark-500">
                Applications move left to right, from approval to collections. Each tab lists the
                applications currently sitting in that stage. Here is a quick walk through all 8.
              </p>
            </>
          )}

          {esEtapa && info && (
            <>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-primary-700">Stage {paso} of 8</p>
              <h3 className="mt-1 pr-6 text-base font-bold text-dark-950">{ETAPA_ETIQUETAS[paso]}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-dark-500">{info.que}</p>
              <p className="mt-2 inline-flex rounded-full bg-dark-50 px-2 py-0.5 text-xs text-dark-500">
                Owner: <span className="ml-1 font-semibold text-dark-700">{info.quien}</span>
              </p>
            </>
          )}

          {paso === ULTIMO && (
            <>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-primary-700">Your turn</p>
              <h3 className="mt-1 pr-6 text-base font-bold text-dark-950">Click any stage to explore</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-dark-500">
                Actions really work here. Try <strong className="text-dark-700">Activate</strong> in stage 6 and
                watch the loan move to stage 7, then check how Risks and Home update.
              </p>
            </>
          )}

          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="flex gap-1" aria-hidden>
              {Array.from({ length: 8 }, (_, i) => (
                <span
                  key={i}
                  className={clsx(
                    'h-1.5 rounded-full transition-[width,background-color] duration-200 ease-out',
                    paso === i + 1 ? 'w-4 bg-primary-500' : paso > i + 1 ? 'w-1.5 bg-primary-300' : 'w-1.5 bg-dark-200',
                  )}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              {paso > 0 && (
                <button
                  type="button"
                  onClick={() => ir(paso - 1)}
                  aria-label="Previous"
                  className="rounded-lg p-2 text-dark-400 hover:bg-dark-50 hover:text-dark-700"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
              )}
              <button
                ref={botonRef}
                type="button"
                onClick={() => (paso === ULTIMO ? cerrar() : ir(paso + 1))}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary-500 px-3.5 py-2 text-sm font-semibold text-white transition-[transform,background-color] duration-150 ease-out hover:bg-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300 focus-visible:ring-offset-2 active:scale-[0.97]"
              >
                {paso === 0 ? 'Show me' : paso === ULTIMO ? 'Start exploring' : 'Next'}
                {paso !== ULTIMO && <ArrowRight className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
