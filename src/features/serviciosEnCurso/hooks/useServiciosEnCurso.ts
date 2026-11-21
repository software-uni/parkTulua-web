import { useQuery } from '@tanstack/react-query';
import { listarServiciosEnCurso } from '../api/serviciosEnCursoApi';
import { ordenarServicios } from '../lib/estados';

export const serviciosEnCursoKeys = {
  lista: (parqueaderoId: string) => ['servicios-en-curso', 'lista', parqueaderoId] as const,
};

/** El personal deja la pantalla abierta: se refresca sola para ver lo que piden los conductores. */
const REFRESCO_MS = 30_000;

export function useServiciosEnCurso(parqueaderoId: string | undefined) {
  return useQuery({
    queryKey: serviciosEnCursoKeys.lista(parqueaderoId ?? ''),
    queryFn: () => listarServiciosEnCurso(parqueaderoId as string),
    select: ordenarServicios,
    enabled: Boolean(parqueaderoId),
    refetchInterval: REFRESCO_MS,
    retry: (intentos) => intentos < 2,
  });
}
