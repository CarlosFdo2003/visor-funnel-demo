import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, Loader2 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { isAuthenticated } from '../lib/auth'

const PUNTOS = [
  'Every application has one active stage, computed from the data, with a clear owner',
  '7 risk rules that catch skipped steps, sorted by severity',
  'Contracts and certificates generated and sent for e-signature automatically (ZapSign API + Make), synced back here once signed',
  'Asset data captured inline or through an emailed form to the sales rep, with two-way Google Sheets sync',
]

// Intro screen. In production this is a two-password login; in the demo it is a
// single "View demo" button.
export function Login() {
  const [cargando, setCargando] = useState(false)
  const { enterDemo } = useAuth()
  const navigate = useNavigate()

  if (isAuthenticated()) {
    return <Navigate to="/" replace />
  }

  async function handleVer() {
    setCargando(true)
    const ok = await enterDemo()
    setCargando(false)
    if (ok) navigate('/')
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-dark-950 px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(closest-side, #22C55E, #06B6D4 60%, transparent)' }}
      />
      <main className="relative w-full max-w-2xl text-center">
        <img src="/logo_platam_pay_light.png" alt="Platam Pay" className="mx-auto h-9 w-auto" />
        <span className="mt-8 inline-flex items-center gap-2 rounded-full border border-primary-400/30 bg-primary-400/10 px-3 py-1 text-xs font-semibold text-primary-400">
          Live demo · fictional data
        </span>
        <h1 className="mt-5 text-4xl font-bold leading-tight text-white md:text-5xl">
          Operations funnel for productive-asset financing
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-dark-300">
          An internal tool I built for Platam Pay Cuotas, one of Platam’s products: installment financing
          that lets small businesses acquire productive assets, like machinery and equipment. It follows every loan through 8 stages, from approval to collections, and flags the
          moment someone skips a step that protects the money.
        </p>

        <ul className="mx-auto mt-7 grid max-w-xl gap-2.5 text-left text-sm text-dark-300">
          {PUNTOS.map((p) => (
            <li key={p} className="flex gap-3">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-400" />
              {p}
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={handleVer}
          disabled={cargando}
          className="group mt-9 inline-flex items-center gap-2 rounded-xl bg-primary-500 px-7 py-3.5 text-base font-bold text-white shadow-lg shadow-primary-500/25 transition-[transform,background-color] duration-150 ease-out hover:bg-primary-600 active:scale-[0.97] disabled:opacity-70"
        >
          {cargando ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
          View demo
          {!cargando && <ArrowRight className="h-5 w-5 transition-transform duration-150 group-hover:translate-x-0.5" />}
        </button>

        <p className="mt-10 text-xs text-dark-500">
          Production stack: React + TypeScript · FastAPI · Supabase (Postgres) · Google Sheets API · Make · ZapSign API · Vercel.
          <br />
          In this demo the backend runs simulated in your browser, using the same business rules.
        </p>
      </main>
    </div>
  )
}
