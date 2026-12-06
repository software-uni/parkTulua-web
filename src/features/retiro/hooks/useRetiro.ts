import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { confirmarSalida, listarPorRetirar } from '../api/retiroApi';

const REFRESCO_MS = 30_000;

export function usePorRetirar(parqueaderoId: string | undefined) {
  return useQuery({
    queryKey: ['retiro', 'por-retirar', parqueaderoId],
    queryFn: () => listarPorRetirar(parqueaderoId as string),
    enabled: Boolean(parqueaderoId),
    refetchInterval: REFRESCO_MS,
  });
}

export function useConfirmarSalida() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ estanciaId, codigo }: { estanciaId: string; codigo: string }) =>
      confirmarSalida(estanciaId, codigo),
    // Con éxito o rechazo, la lista real cambió (o los intentos): se vuelve a leer.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['retiro'] });
      void queryClient.invalidateQueries({ queryKey: ['reservas'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}