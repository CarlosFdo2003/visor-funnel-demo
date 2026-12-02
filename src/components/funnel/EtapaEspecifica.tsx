import type { FunnelItem } from '../../types/funnel'
import { Badge } from '../ui/Badge'
import { Dropdown } from '../ui/Dropdown'
import { ChecklistEntrega } from '../prestamo/ChecklistEntrega'
import { formatCurrency, formatDate } from '../../lib/format'
import { ESTADO_APROBACION_OPCIONES, ESTADO_COBRANZA_COLOR } from '../../lib/constants'

interface EtapaEspecificaProps {
  etapa: number
  item: FunnelItem
  onPatchCampo: (field: string, value: unknown) => void
}

export function EtapaEspecifica({ etapa, item, onPatchCampo }: EtapaEspecificaProps) {
  const campos = item.campos_etapa

  if (etapa === 1) {
    return (
      <td className="px-3 py-2">
        <Dropdown
          value={(campos.estado_aprobacion as string) ?? ''}
          options={ESTADO_APROBACION_OPCIONES}
          onChange={(value) => onPatchCampo('estado_aprobacion', value)}
        />
      </td>
    )
  }

  if (etapa === 3) {
    return (
      <td className="px-3 py-2">
        <Badge
          className={
            campos.estado_certificado === 'Completed'
              ? 'bg-primary-100 text-primary-700'
              : 'bg-warning-100 text-warning-600'
          }
        >
          {(campos.estado_certificado as string) || 'Pending'}
        </Badge>
      </td>
    )
  }

  if (etapa === 4) {
    return (
      <td className="px-3 py-2">
        <div className="grid grid-cols-2 gap-1 text-xs">
          <input
            className="rounded border border-dark-200 px-1.5 py-1"
            placeholder="Asset type"
            defaultValue={(campos.maquina_tipo_bien as string) ?? ''}
            onBlur={(e) => e.target.value !== String(campos.maquina_tipo_bien ?? '') && onPatchCampo('maquina_tipo_bien', e.target.value)}
          />
          <input
            className="rounded border border-dark-200 px-1.5 py-1"
            placeholder="Model"
            defaultValue={(campos.maquina_referencia as string) ?? ''}
            onBlur={(e) => e.target.value !== String(campos.maquina_referencia ?? '') && onPatchCampo('maquina_referencia', e.target.value)}
          />
          <input
            className="rounded border border-dark-200 px-1.5 py-1"
            placeholder="Serial no."
            defaultValue={(campos.maquina_serie as string) ?? ''}
            onBlur={(e) => e.target.value !== String(campos.maquina_serie ?? '') && onPatchCampo('maquina_serie', e.target.value)}
          />
          <input
            className="rounded border border-dark-200 px-1.5 py-1"
            placeholder="Value"
            defaultValue={(campos.maquina_valor as string) ?? ''}
            onBlur={(e) => e.target.value !== String(campos.maquina_valor ?? '') && onPatchCampo('maquina_valor', e.target.value)}
          />
        </div>
      </td>
    )
  }

  if (etapa === 6) {
    const gmOk = campos.gm_firmada_url != null
    const certOk = campos.estado_certificado === 'Completed'

    return (
      <td className="px-3 py-2 text-xs">
        <div className={certOk ? 'text-primary-600' : 'text-warning-600'}>
          Certificate: {certOk ? 'OK' : 'Pending'}
        </div>
        <div className={gmOk ? 'text-primary-600' : 'text-dark-300'}>
          Collateral: {gmOk ? 'Signed' : 'N/A'}
        </div>

        <ChecklistEntrega
          className="mt-1.5 border-t border-dark-100 pt-1.5"
          actaUrl={campos.acta_entrega_url as string | null}
          fotoMaquinaUrl={campos.foto_maquina_url as string | null}
          fotoLocalUrl={campos.foto_local_url as string | null}
          confirmacionCliente={campos.confirmacion_cliente as string | null}
          tieneGm={Boolean(campos.tiene_gm)}
          gmFirmadaUrl={campos.gm_firmada_url as string | null}
          maquinaTipoBien={campos.maquina_tipo_bien as string | null}
          maquinaReferencia={campos.maquina_referencia as string | null}
          maquinaSerie={campos.maquina_serie as string | null}
          maquinaValor={campos.maquina_valor as number | null}
        />
      </td>
    )
  }

  if (etapa === 7) {
    return (
      <td className="px-3 py-2 text-sm text-dark-500">
        Expected: {formatDate(campos.fecha_desembolso_aprox as string | null)}
      </td>
    )
  }

  if (etapa === 8) {
    const estado = campos.estado_cobranza as string | null
    return (
      <td className="px-3 py-2 text-sm">
        {estado && (
          <Badge className={ESTADO_COBRANZA_COLOR[estado] ?? 'bg-dark-100 text-dark-600'}>
            {estado}
          </Badge>
        )}
        <div className="mt-1 text-xs text-dark-400">
          {(campos.dias_mora as number) > 0 && `${campos.dias_mora} days overdue · `}
          {formatCurrency(campos.saldo_mora as number | null)}
        </div>
      </td>
    )
  }

  // etapa 2 y 5: sin columnas propias además de las base (§8.7) -- el link
  // relevante (Firma Contrato / LINK GM) se ofrece como acción, no como celda.
  return <td className="px-3 py-2" />
}
