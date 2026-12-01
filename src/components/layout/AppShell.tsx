import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { MobileNav, Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { DemoBanner } from '../demo/DemoBanner'
import { isAuthenticated } from '../../lib/auth'

// Chequeo periódico de inactividad (§ cierre a las 12h): cubre el caso de una
// pestaña que se queda abierta sin navegar ni hacer requests -- los otros dos
// puntos de chequeo (aquí, al montar/cambiar de ruta, y en lib/api.ts, en cada
// request) no alcanzarían a detectarlo por sí solos.
const INTERVALO_CHEQUEO_MS = 60_000

export function AppShell() {
  const [autenticado, setAutenticado] = useState(isAuthenticated())

  useEffect(() => {
    const id = setInterval(() => setAutenticado(isAuthenticated()), INTERVALO_CHEQUEO_MS)
    return () => clearInterval(id)
  }, [])

  if (!autenticado) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="flex h-screen overflow-hidden bg-dark-50">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <DemoBanner />
        <TopBar />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
        <MobileNav />
      </div>
    </div>
  )
}
