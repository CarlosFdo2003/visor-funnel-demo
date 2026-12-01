import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'

export function useFunnel(etapa: number, params?: { partnerId?: number; search?: string }) {
  return useQuery({
    queryKey: ['funnel', etapa, params],
    queryFn: () => api.funnel.get(etapa, params),
    staleTime: 30_000, // §8.3: refetch solo si el usuario vuelve al tab después de 30s
  })
}
