import { NavLink } from 'react-router-dom'
import { AlertTriangle, BarChart3, Home, Layers } from 'lucide-react'
import clsx from 'clsx'

export const NAV_ITEMS = [
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/funnel/1', label: 'Funnel', icon: Layers },
  { to: '/riesgos', label: 'Riesgos', icon: AlertTriangle },
  { to: '/stats', label: 'Stats', icon: BarChart3 },
]

export function Sidebar() {
  return (
    <nav className="hidden h-full w-56 shrink-0 flex-col md:flex gap-1 border-r border-dark-800 bg-dark-950 p-4">
      <div className="mb-4 flex items-center px-2">
        <img
          src="/logo_platam_pay_light.png"
          alt="Platam"
          className="h-8 w-auto"
        />
      </div>
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            clsx(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'bg-primary-400/20 text-primary-400'
                : 'text-dark-300 hover:bg-dark-900 hover:text-white',
            )
          }
        >
          <Icon className="h-4 w-4" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

/** Navegación inferior para pantallas pequeñas (la barra lateral se oculta). */
export function MobileNav() {
  return (
    <nav className="flex shrink-0 border-t border-dark-800 bg-dark-950 md:hidden">
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            clsx(
              'flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium',
              isActive ? 'text-primary-400' : 'text-dark-300',
            )
          }
        >
          <Icon className="h-5 w-5" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
