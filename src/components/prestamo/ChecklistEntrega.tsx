import { useState } from 'react'
import clsx from 'clsx'
import { ModalEntregaDetalle } from './ModalEntregaDetalle'

interface ChecklistEntregaProps {
  actaUrl: string | null
  fotoMaquinaUrl: string | null
  fotoLocalUrl: string | null
  confirmacionCliente: string | null
  tieneGm: boolean
  gmFirmadaUrl: string | null
  maquinaTipoBien: string | null
  maquinaReferencia: string | null
  maquinaSerie: string | null
  maquinaValor: number | null
  className?: string
}

interface ImagenAbierta {
  titulo: string
  url: string
}

function ChipItem({
  label,
  url,
  onAbrir,
}: {
  label: string
  url: string | null
  onAbrir: (item: ImagenAbierta) => void
}) {
  const ok = !!url
  return (
    <button
      type="button"
      disabled={!ok}
      onClick={() => ok && onAbrir({ titulo: label, url })}
      className={clsx(
        'rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
        ok
          ? 'bg-primary-100 text-primary-700 hover:bg-primary-200'
          : 'cursor-default bg-error-100 text-error-600',
      )}
    >
      {label} · {ok ? 'View' : 'Missing'}
    </button>
  )
}

// Checklist de la entrega de máquina (addendum "Flujo de Acta de Entrega",
// Tally + Make + Sendpulse), como chips en vez de líneas. Cada ítem con
// imagen abre un popup (no una pestaña nueva) con la imagen + GM + data de
// máquina al lado, para verificar todo sin salir de la vista. "Falta
// confirmación" NO es un riesgo -- solo lo es la respuesta explícita "No he
// recibido máquina" (regla `cliente_niega_recepcion`, ya en v_riesgos).
export function ChecklistEntrega({
  actaUrl,
  fotoMaquinaUrl,
  fotoLocalUrl,
  confirmacionCliente,
  tieneGm,
  gmFirmadaUrl,
  maquinaTipoBien,
  maquinaReferencia,
  maquinaSerie,
  maquinaValor,
  className,
}: ChecklistEntregaProps) {
  const [imagenAbierta, setImagenAbierta] = useState<ImagenAbierta | null>(null)
  const confirmoOk = confirmacionCliente === 'I confirm I received it'
  const negoRecepcion = confirmacionCliente === 'I have not received the machine'

  return (
    <>
      <div className={clsx('flex flex-wrap gap-1.5', className)}>
        <ChipItem label="Delivery certificate" url={actaUrl} onAbrir={setImagenAbierta} />
        <ChipItem label="Machine photos" url={fotoMaquinaUrl} onAbrir={setImagenAbierta} />
        <ChipItem label="Storefront photos" url={fotoLocalUrl} onAbrir={setImagenAbierta} />
        <span
          className={clsx(
            'rounded-full px-2.5 py-1 text-xs font-medium',
            confirmoOk ? 'bg-primary-100 text-primary-700' : 'bg-error-100 text-error-600',
          )}
        >
          Client confirmation ·{' '}
          {confirmoOk ? 'Confirmed' : negoRecepcion ? 'Not received' : 'Missing'}
        </span>
      </div>

      <ModalEntregaDetalle
        open={imagenAbierta != null}
        onClose={() => setImagenAbierta(null)}
        titulo={imagenAbierta?.titulo ?? ''}
        imagenUrl={imagenAbierta?.url ?? ''}
        tieneGm={tieneGm}
        gmFirmadaUrl={gmFirmadaUrl}
        maquinaTipoBien={maquinaTipoBien}
        maquinaReferencia={maquinaReferencia}
        maquinaSerie={maquinaSerie}
        maquinaValor={maquinaValor}
      />
    </>
  )
}
