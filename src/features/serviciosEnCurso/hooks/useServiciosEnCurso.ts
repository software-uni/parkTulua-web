import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { contarServiciosEnCurso, listarServiciosEnCurso } from '../api/serviciosEnCursoApi';
import type { FiltroEstadoSolicitud } from '../types/serviciosEnCurso.types';

const base = (parqueaderoId: string) => ['servicios-en-curso', 'lista', parqueaderoId] as const;

export const serviciosEnCursoKeys = {
  /** Prefijo común: invalidarlo refresca las páginas y los conteos. */
  lista: base,
  pagina: (parqueaderoId: string, filtro: FiltroEstadoSolicitud, pagina: number) =>
    [...base(parqueaderoId), 'pagina', filtro, pagina] as const,
  conteos: (parqueaderoId: string) => [...base(parqueaderoId), 'conteos'] as const,
};

/** El personal deja la pantalla abierta: se refresca sola para ver lo que piden los conductores. */
const REFRESCO_MS = 30_000;

export function useServiciosEnCurso(
  parqueaderoId: string | undefined,
  filtro: FiltroEstadoSolicitud,
  pagina: number,
) {
  return useQuery({
    queryKey: serviciosEnCursoKeys.pagina(parqueaderoId ?? '', filtro, pagina),
    queryFn: () => listarServiciosEnCurso(parqueaderoId as string, filtro, pagina),
    enabled: Boolean(parqueaderoId),
    placeholderData: keepPreviousData,
    refetchInterval: REFRESCO_MS,
    retry: (intentos) => intentos < 2,
  });
}

export function useConteosServiciosEnCurso(parqueaderoId: string | undefined) {
  return useQuery({
    queryKey: serviciosEnCursoKeys.conteos(parqueaderoId ?? ''),
    queryFn: () => contarServiciosEnCurso(parqueaderoId as string),
    enabled: Boolean(parqueaderoId),
    refetchInterval: REFRESCO_MS,
    retry: (intentos) => intentos < 2,
  });
}
