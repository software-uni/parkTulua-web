import { useQuery } from '@tanstack/react-query';
import { listarPagos, obtenerIndicadoresDelDia } from '../api/pagosApi';

const REFRESCO_MS = 60_000;

export function usePagos(parqueaderoId: string) {
    return useQuery({
        queryKey: ['pagos', 'lista', parqueaderoId],
        queryFn: () => listarPagos(parqueaderoId),
        enabled: Boolean(parqueaderoId),
        refetchInterval: REFRESCO_MS,
        retry: 1,
    });
}

export function useIndicadoresPagos(parqueaderoId: string) {
    return useQuery({
        queryKey: ['pagos', 'indicadores', parqueaderoId],
        queryFn: () => obtenerIndicadoresDelDia(parqueaderoId),
        enabled: Boolean(parqueaderoId),
        refetchInterval: REFRESCO_MS,
        retry: 1,
    });
}