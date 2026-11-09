import { useMutation, useQueryClient } from '@tanstack/react-query';
import { crearServicio, editarServicio, type DatosServicio } from '../api/serviciosApi';
import type { Servicio } from '../types/servicio.types';
import { serviciosKeys } from './useServicios';

interface Entrada {
  parqueaderoId: string;
  /** Si viene, se edita ese servicio; si no, se crea uno nuevo. */
  servicio: Servicio | null;
  datos: DatosServicio;
}

export function useGuardarServicio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ parqueaderoId, servicio, datos }: Entrada) =>
      servicio ? editarServicio(servicio.id, datos) : crearServicio(parqueaderoId, datos),
    onSuccess: (_guardado, { parqueaderoId }) =>
      queryClient.invalidateQueries({ queryKey: serviciosKeys.lista(parqueaderoId) }),
  });
}
