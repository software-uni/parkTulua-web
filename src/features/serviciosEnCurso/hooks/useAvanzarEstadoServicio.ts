import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cambiarEstadoSolicitud } from '../api/serviciosEnCursoApi';
import { siguienteEstado } from '../lib/estados';
import type { ServicioEnCurso } from '../types/serviciosEnCurso.types';
import { serviciosEnCursoKeys } from './useServiciosEnCurso';

/** Pasa el servicio al paso siguiente: en espera → en proceso → completado. */
export function useAvanzarEstadoServicio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (servicio: ServicioEnCurso) =>
      cambiarEstadoSolicitud(servicio.id, siguienteEstado(servicio.estado)),
    // Con éxito o con error (p. ej. otro compañero ya lo cambió), se vuelve a leer la lista real.
    onSettled: (_resultado, _error, servicio) =>
      queryClient.invalidateQueries({
        queryKey: serviciosEnCursoKeys.lista(servicio.parqueaderoId),
      }),
  });
}
