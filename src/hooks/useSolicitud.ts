import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { useToast } from '../components/ui/Toast'
import type { FunnelResponse } from '../types/funnel'

interface PatchVars {
  idSolicitud: number
  field: string
  value: unknown
  etapa: number
}

/** PATCH con optimistic update sobre la cache de `useFunnel` (§8.7). Si falla,
 * revierte el valor anterior y muestra un toast de error. */
export function usePatchSolicitud() {
  const queryClient = useQueryClient()
  const { show } = useToast()

  return useMutation({
    mutationFn: ({ idSolicitud, field, value }: PatchVars) =>
      api.solicitudes.patch(idSolicitud, field, value),
    onMutate: async (vars) => {
      const queryKey = ['funnel', vars.etapa]
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueriesData<FunnelResponse>({ queryKey })

      queryClient.setQueriesData<FunnelResponse>({ queryKey }, (old) => {
        if (!old) return old
        return {
          ...old,
          items: old.items.map((item) =>
            item.id_solicitud === vars.idSolicitud
              ? { ...item, campos_etapa: { ...item.campos_etapa, [vars.field]: vars.value } }
              : item,
          ),
        }
      })

      return { previous }
    },
    onError: (_err, _vars, context) => {
      context?.previous.forEach(([key, data]) => {
        queryClient.setQueryData(key, data)
      })
      show('No se pudo guardar el cambio. Se revirtió.', 'error')
    },
    onSuccess: (result, vars) => {
      const body = result as { sheet_sync?: string; warning?: string; loan_id?: string }
      if (body?.sheet_sync === 'failed') {
        show(body.warning ?? 'Se guardó pero no se reflejó en el Sheet todavía.', 'warning')
      } else if (vars.field === 'activar' && body?.loan_id) {
        show(`Activada. Make creó el préstamo ${body.loan_id} y lo envió a Tesorería.`, 'success')
      } else if (vars.field === 'proceso_activo') {
        show('Solicitud marcada como desistida.', 'success')
      } else {
        show('Guardado en el visor y en el Sheet.', 'success')
      }
    },
    onSettled: () => {
      // Reconcilia con la verdad del servidor tras el optimistic update. Se
      // invalidan todas las etapas (no solo la actual): un cambio puede mover
      // la solicitud de etapa o crear/resolver un riesgo.
      queryClient.invalidateQueries({ queryKey: ['funnel'] })
      queryClient.invalidateQueries({ queryKey: ['inicio'] })
      queryClient.invalidateQueries({ queryKey: ['riesgos'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}
