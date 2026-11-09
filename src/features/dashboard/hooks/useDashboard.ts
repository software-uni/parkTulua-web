import { useQuery } from '@tanstack/react-query';
import {
    listarPagosRecientes,
    listarReservasHoy,
    obtenerIngresos,
    obtenerResumenOcupacion,
} from '../api/dashboardApi';

/** El panel se refresca solo cada minuto para que los cupos y las reservas no queden viejos. */
const REFRESCO_MS = 60_000;

const opciones = (parqueaderoId: string) => ({
    enabled: Boolean(parqueaderoId),
    refetchInterval: REFRESCO_MS,
    retry: 1,
});

export function useResumenOcupacion(parqueaderoId: string) {
    return useQuery({
        queryKey: ['dashboard', 'ocupacion', parqueaderoId],
        queryFn: () => obtenerResumenOcupacion(parqueaderoId),
        ...opciones(parqueaderoId),
    });
}

export function useIngresos(parqueaderoId: string) {
    return useQuery({
        queryKey: ['dashboard', 'ingresos', parqueaderoId],
        queryFn: () => obtenerIngresos(parqueaderoId),
        ...opciones(parqueaderoId),
    });
}

export function useReservasHoy(parqueaderoId: string) {
    return useQuery({
        queryKey: ['dashboard', 'reservas-hoy', parqueaderoId],
        queryFn: () => listarReservasHoy(parqueaderoId),
        ...opciones(parqueaderoId),
    });
}

export function usePagosRecientes(parqueaderoId: string) {
    return useQuery({
        queryKey: ['dashboard', 'pagos-recientes', parqueaderoId],
        queryFn: () => listarPagosRecientes(parqueaderoId),
        ...opciones(parqueaderoId),
    });
}