import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cambiarEstadoServicio } from '../api/serviciosApi';
import type { Servicio } from '../types/servicio.types';
import { serviciosKeys } from './useServicios';

export function useCambiarEstadoServicio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ servicio, activo }: { servicio: Servicio; activo: boolean }) =>
      cambiarEstadoServicio(servicio.id, activo),
    // Devolver la promesa hace que la mutación espere a que la lista se refresque.
    onSuccess: (_actualizado, { servicio }) =>
      queryClient.invalidateQueries({ queryKey: serviciosKeys.lista(servicio.parqueaderoId) }),
  });
}
