import { Copy } from 'lucide-react'
import { Timeline } from './Timeline'
import { BloqueContrato } from './BloqueContrato'
import { BloqueGM } from './BloqueGM'
import { BloqueMaquina } from './BloqueMaquina'
import { ChecklistEntrega } from './ChecklistEntrega'
import { TablaPagos } from './TablaPagos'
import { Badge } from '../ui/Badge'
import { formatCurrency, formatDate } from '../../lib/format'
import { useToast } from '../ui/Toast'
import type { PrestamoDetalle } from '../../types/prestamo'

const ESTADO_APROBACION_COLOR: Record<string, string> = {
  Rechazado: 'bg-error-100 text-error-600',
  'Aprobado - Activo': 'bg-primary-100 text-primary-600',
  'Aprobado - Firmado': 'bg-primary-100 text-primary-600',
  'Aprobado - Pagado': 'bg-primary-100 text-primary-600',
  'Aprobado - En Firma': 'bg-tertiary-100 text-tertiary-600',
}

export function DetalleContenido({ data }: { data: PrestamoDetalle }) {
  const { solicitud, prestamo, desembolso, pagos, timeline } = data
  const s = solicitud as Record<string, unknown>
  const { show } = useToast()

  const tieneGm = Boolean(s.tiene_gm)
  const loanId = (s.loan_id as string | null) ?? null
  const estadoAprobacion = s.estado_aprobacion as string | null

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-dark-100 bg-white p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-dark-950">
                {(s.nombre_razon_social as string) || 'Sin nombre'}
              </h1>
              {estadoAprobacion && (
                <Badge className={ESTADO_APROBACION_COLOR[estadoAprobacion] ?? 'bg-dark-100 text-dark-600'}>
                  {estadoAprobacion}
                </Badge>
              )}
            </div>
            <p className="text-sm text-dark-400">{s.nombre_negocio as string}</p>
          </div>
          <div className="text-right text-sm text-dark-500">
            <div>
              ID {s.id_solicitud as number}
              {loanId ? ` · ${loanId}` : ''}
            </div>
            <div>
              {s.tipo_documento as string} {s.numero_documento as string}
            </div>
          </div>
        </div>
        <Timeline nodos={timeline} />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <BloqueContrato
          urlFirmaContrato={s.url_firma_contrato as string | null}
          urlContratoFirmado={s.url_contrato_firmado as string | null}
          timestampFirma={s.timestamp_firma as string | null}
        />
        {tieneGm && (
          <BloqueGM
            enlaceGm={s.enlace_gm as string | null}
            gmFirmadaUrl={s.gm_firmada_url as string | null}
            timestampGm={s.timestamp_gm as string | null}
          />
        )}
        {tieneGm && (
          <BloqueMaquina
            tipoBien={s.maquina_tipo_bien as string | null}
            referencia={s.maquina_referencia as string | null}
            serie={s.maquina_serie as string | null}
            valor={s.maquina_valor as number | null}
          />
        )}

        {(desembolso || loanId) && (
          <div className="rounded-xl border border-dark-100 bg-white p-4">
            <h3 className="mb-3 text-sm font-semibold text-dark-950">Desembolso</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-dark-400">Fecha aprox.</dt>
                <dd className="text-dark-950">
                  {formatDate((desembolso?.fecha_desembolso_aprox as string) ?? null)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-dark-400">Fecha real</dt>
                <dd className="text-dark-950">
                  {formatDate((desembolso?.fecha_desembolso_real as string) ?? null)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-dark-400">Monto</dt>
                <dd className="text-dark-950">
                  {formatCurrency((desembolso?.monto_desembolsar as number) ?? null)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-dark-400">Comprobante</dt>
                <dd>
                  {desembolso?.comprobante_url ? (
                    <a
                      href={desembolso.comprobante_url as string}
                      target="_blank"
                      rel="noreferrer"
                      className="text-tertiary-600 hover:text-tertiary-700"
                    >
                      Ver
                    </a>
                  ) : (
                    <span className="text-dark-300">—</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>
        )}

        <div className="rounded-xl border border-dark-100 bg-white p-4">
          <h3 className="mb-3 text-sm font-semibold text-dark-950">Contacto comercial</h3>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-dark-400">Vendedor</dt>
              <dd className="text-dark-950">{(s.vendedor as string) || '—'}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-dark-400">Contacto</dt>
              <dd className="flex items-center gap-2">
                {s.contacto_vendedor ? (
                  <>
                    <a href={`tel:${s.contacto_vendedor}`} className="text-dark-950">
                      {s.contacto_vendedor as string}
                    </a>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(String(s.contacto_vendedor))
                        show('Copiado al portapapeles', 'success')
                      }}
                      title="Copiar"
                      className="text-dark-300 hover:text-dark-600"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </>
                ) : (
                  <span className="text-dark-300">—</span>
                )}
              </dd>
            </div>
          </dl>
        </div>

        {loanId && (
          <div className="rounded-xl border border-dark-100 bg-white p-4">
            <h3 className="mb-3 text-sm font-semibold text-dark-950">Entrega de máquina</h3>
            <div className="text-sm">
              <ChecklistEntrega
                actaUrl={s.acta_entrega_url as string | null}
                fotoMaquinaUrl={s.foto_maquina_url as string | null}
                fotoLocalUrl={s.foto_local_url as string | null}
                confirmacionCliente={s.confirmacion_cliente as string | null}
                tieneGm={tieneGm}
                gmFirmadaUrl={s.gm_firmada_url as string | null}
                maquinaTipoBien={s.maquina_tipo_bien as string | null}
                maquinaReferencia={s.maquina_referencia as string | null}
                maquinaSerie={s.maquina_serie as string | null}
                maquinaValor={s.maquina_valor as number | null}
              />
            </div>
          </div>
        )}

        {prestamo && (
          <div className="rounded-xl border border-dark-100 bg-white p-4">
            <h3 className="mb-3 text-sm font-semibold text-dark-950">Préstamo</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-dark-400">Capital original</dt>
                <dd className="text-dark-950">
                  {formatCurrency(prestamo.capital_original as number | null)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-dark-400">Saldo vigente</dt>
                <dd className="text-dark-950">
                  {formatCurrency(prestamo.saldo_capital_vigente as number | null)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-dark-400">Días de mora</dt>
                <dd className="text-dark-950">{(prestamo.dias_mora as number) ?? 0}</dd>
              </div>
            </dl>
          </div>
        )}
      </div>

      {loanId && <TablaPagos pagos={pagos} />}
    </div>
  )
}
