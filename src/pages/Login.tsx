import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { useAuth } from '../hooks/useAuth'
import { isAuthenticated } from '../lib/auth'

export function Login() {
  const [paso, setPaso] = useState<1 | 2>(1)
  // DEMO: credenciales prellenadas; el login simulado acepta cualquier valor.
  const [password, setPassword] = useState('demo-platam')
  const [password2, setPassword2] = useState('demo-platam')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  if (isAuthenticated()) {
    return <Navigate to="/" replace />
  }

  function handleContinuar(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setPaso(2)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const result = await login(password, password2)
    setLoading(false)
    if (result.ok) {
      navigate('/')
    } else {
      setError(result.message)
      setPassword2('')
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-10 bg-dark-950 px-4 py-10 lg:flex-row lg:gap-16">
      <section className="max-w-md text-dark-300">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary-400/30 bg-primary-400/10 px-3 py-1 text-xs font-semibold text-primary-400">
          Live demo · datos ficticios
        </span>
        <h2 className="mt-4 text-3xl font-bold leading-tight text-white">
          Visor operativo para créditos de maquinaria en cuotas
        </h2>
        <p className="mt-3 text-sm leading-relaxed">
          Herramienta interna construida para Platam Pay. Sigue cada solicitud a través de 8 etapas,
          desde la aprobación hasta la cobranza, y detecta automáticamente cuando alguien se salta un
          paso que protege el dinero.
        </p>
        <ul className="mt-5 space-y-2 text-sm">
          <li className="flex gap-2"><span className="text-primary-400">●</span>Etapa activa calculada desde los datos, con un responsable por etapa</li>
          <li className="flex gap-2"><span className="text-primary-400">●</span>7 reglas de riesgo ordenadas por severidad</li>
          <li className="flex gap-2"><span className="text-primary-400">●</span>Escritura bidireccional con Google Sheets y webhooks de Make</li>
        </ul>
        <p className="mt-5 text-xs text-dark-500">
          Producción: React + TypeScript · FastAPI · Supabase (Postgres) · Google Sheets API · Vercel.
          En esta demo, el backend corre simulado en el navegador con las mismas reglas.
        </p>
      </section>
      <form
        onSubmit={paso === 1 ? handleContinuar : handleSubmit}
        className="w-full max-w-sm rounded-xl bg-white p-8 shadow-2xl"
      >
        <div className="mb-6 flex flex-col items-center gap-3">
          <img
            src="/logo_platam_pay_light.png"
            alt="Platam Pay"
            className="h-10 w-auto"
          />
          <h1 className="text-xl font-bold text-dark-950">Visor Funnel Operativo</h1>
        </div>

        {paso === 1 ? (
          <>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-dark-700">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
              className="mb-4 w-full rounded-lg border border-dark-200 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
            />
            {error && <p className="mb-4 text-sm text-error-600">{error}</p>}
            <Button type="submit" disabled={!password} className="w-full">
              Continuar
            </Button>
            <p className="mt-3 text-center text-xs text-dark-400">
              Demo: las contraseñas ya vienen llenas. En producción, el acceso usa doble contraseña.
            </p>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                setPaso(1)
                setPassword2('')
                setError(null)
              }}
              className="mb-3 flex items-center gap-1 text-xs font-medium text-dark-400 hover:text-dark-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Atrás
            </button>
            <label htmlFor="password2" className="mb-1 block text-sm font-medium text-dark-700">
              Segunda contraseña
            </label>
            <input
              id="password2"
              type="password"
              value={password2}
              onChange={(e) => setPassword2(e.target.value)}
              autoFocus
              className="mb-4 w-full rounded-lg border border-dark-200 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
            />
            {error && <p className="mb-4 text-sm text-error-600">{error}</p>}
            <Button type="submit" disabled={loading || !password2} className="w-full">
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </>
        )}
      </form>
    </div>
  )
}
