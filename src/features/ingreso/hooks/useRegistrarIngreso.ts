import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ingresarConCodigoManual, ingresarConQr } from '../api/ingresoApi';

type Entrada =
  | { tipo: 'qr'; qr: string }
  | { tipo: 'manual'; parqueaderoId: string; codigo: string };

export function useRegistrarIngreso() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (entrada: Entrada) =>
      entrada.tipo === 'qr'
        ? ingresarConQr(entrada.qr)
        : ingresarConCodigoManual(entrada.parqueaderoId, entrada.codigo),
    // Hay un vehículo nuevo dentro: Reservas y Verificar retiro deben volver a leer.
    onSuccess: (resultado) => {
      if (!resultado.ok) return;
      void queryClient.invalidateQueries({ queryKey: ['reservas'] });
      void queryClient.invalidateQueries({ queryKey: ['retiro'] });
    },
  });
}