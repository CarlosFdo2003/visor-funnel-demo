import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useCallback, useState } from 'react'
import { SearchBar } from '../common/SearchBar'
import { useAuth } from '../../hooks/useAuth'
import { api } from '../../lib/api'

interface ResultadoBusqueda {
  id_solicitud: number
  loan_id: string | null
  nombre_razon_social: string | null
  partner_alias: string | null
  etapa_num: number
}

export function TopBar() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [resultados, setResultados] = useState<ResultadoBusqueda[]>([])
  const [open, setOpen] = useState(false)

  const handleSearch = useCallback(async (q: string) => {
    if (!q) {
      setResultados((prev) => (prev.length === 0 ? prev : []))
      setOpen(false)
      return
    }
    const { resultados: items } = await api.buscar(q)
    setResultados(items as ResultadoBusqueda[])
    setOpen(true)
  }, [])

  function irADetalle(resultado: ResultadoBusqueda) {
    setOpen(false)
    if (resultado.loan_id) {
      navigate(`/prestamo/${resultado.loan_id}`)
    } else {
      navigate(`/solicitud/${resultado.id_solicitud}`)
    }
  }

  return (
    <header className="flex items-center justify-between gap-3 border-b border-dark-100 bg-white px-4 py-3 md:px-6">
      <div className="relative w-full max-w-md">
        <SearchBar placeholder="Buscar por nombre, documento o LOAN ID..." onSearch={handleSearch} />
        {open && resultados.length > 0 && (
          <div className="absolute z-40 mt-1 w-full rounded-lg border border-dark-100 bg-white shadow-lg">
            {resultados.slice(0, 8).map((r) => (
              <button
                key={r.id_solicitud}
                onClick={() => irADetalle(r)}
                className="flex w-full flex-col items-start px-4 py-2 text-left text-sm hover:bg-dark-50"
              >
                <span className="font-medium text-dark-950">{r.nombre_razon_social}</span>
                <span className="text-xs text-dark-400">
                  {r.partner_alias} ·{' '}
                  {r.loan_id ?? (r.etapa_num === 0 ? 'Fuera del funnel' : `Etapa ${r.etapa_num}`)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      <button
        onClick={logout}
        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-dark-500 hover:bg-dark-50 hover:text-dark-950"
      >
        <LogOut className="h-4 w-4" />
        Salir
      </button>
    </header>
  )
}
