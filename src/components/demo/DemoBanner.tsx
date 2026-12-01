import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { FlaskConical, RotateCcw } from 'lucide-react'
import { reiniciarDemo } from '../../demo/engine'
import { useToast } from '../ui/Toast'

export function DemoBanner() {
  const queryClient = useQueryClient()
  const { show } = useToast()
  const [reiniciando, setReiniciando] = useState(false)

  async function handleReiniciar() {
    setReiniciando(true)
    reiniciarDemo()
    await queryClient.invalidateQueries()
    setReiniciando(false)
    show('Demo reiniciada con la data original.', 'success')
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 bg-dark-950 px-4 py-1.5 md:px-6 text-xs text-dark-300">
      <span className="flex items-center gap-2">
        <FlaskConical className="h-3.5 w-3.5 text-primary-400" />
        <span>
          <strong className="font-semibold text-white">Demo</strong> · Clientes, montos y documentos ficticios.
          Las acciones funcionan y se guardan solo en este navegador.
        </span>
      </span>
      <button
        type="button"
        onClick={handleReiniciar}
        disabled={reiniciando}
        className="flex items-center gap-1.5 rounded-md px-2 py-0.5 font-medium text-primary-400 hover:bg-dark-800 disabled:opacity-50"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reiniciar demo
      </button>
    </div>
  )
}
