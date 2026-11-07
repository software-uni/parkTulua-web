import { useQuery } from '@tanstack/react-query';
import { listarServicios } from '../api/serviciosApi';

export const serviciosKeys = {
  lista: (parqueaderoId: string) => ['servicios', 'lista', parqueaderoId] as const,
};

export function useServicios(parqueaderoId: string | undefined) {
  return useQuery({
    queryKey: serviciosKeys.lista(parqueaderoId ?? ''),
    queryFn: () => listarServicios(parqueaderoId as string),
    enabled: Boolean(parqueaderoId),
    retry: (intentos) => intentos < 2,
  });
}
