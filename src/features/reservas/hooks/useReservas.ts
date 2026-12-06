import { useQuery } from '@tanstack/react-query';
import { listarReservas } from '../api/reservasApi';

/** El personal deja la pantalla abierta: se refresca sola. */
const REFRESCO_MS = 30_000;

export function useReservas(parqueaderoId: string | undefined) {
  return useQuery({
    queryKey: ['reservas', parqueaderoId],
    queryFn: () => listarReservas(parqueaderoId as string),
    enabled: Boolean(parqueaderoId),
    refetchInterval: REFRESCO_MS,
  });
}