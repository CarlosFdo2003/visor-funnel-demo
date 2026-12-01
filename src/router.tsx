import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { Login } from './pages/Login'
import { Inicio } from './pages/Inicio'
import { Funnel } from './pages/Funnel'
import { Riesgos } from './pages/Riesgos'
import { Stats } from './pages/Stats'
import { DetallePrestamo } from './pages/DetallePrestamo'
import { DetalleSolicitud } from './pages/DetalleSolicitud'

export const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <Inicio /> },
      { path: 'funnel/:etapa', element: <Funnel /> },
      { path: 'riesgos', element: <Riesgos /> },
      { path: 'stats', element: <Stats /> },
      { path: 'prestamo/:loanId', element: <DetallePrestamo /> },
      { path: 'solicitud/:idSolicitud', element: <DetalleSolicitud /> },
    ],
  },
  { path: '*', element: <div className="p-8 text-center text-dark-500">Página no encontrada</div> },
])
