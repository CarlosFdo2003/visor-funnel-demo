import { MessageCircle } from 'lucide-react'
import type { FunnelItem } from '../../types/funnel'
import { buildWhatsappUrl } from '../../lib/whatsapp'

export function ColumnaVendedor({ etapa, item }: { etapa: number; item: FunnelItem }) {
  const whatsappUrl = buildWhatsappUrl(etapa, item)

  return (
    <td className="px-3 py-2 text-sm text-dark-500">
      <div className="flex items-center gap-1.5">
        <span className="truncate" title={item.vendedor ?? undefined}>
          {item.vendedor || '—'}
        </span>
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            title={`Escribir a ${item.vendedor ?? 'vendedor'} por WhatsApp`}
            onClick={(e) => e.stopPropagation()}
            className="shrink-0 rounded-full p-1 text-primary-600 hover:bg-primary-100"
          >
            <MessageCircle className="h-4 w-4" />
          </a>
        )}
      </div>
    </td>
  )
}
