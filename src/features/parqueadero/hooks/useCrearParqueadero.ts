import { useMutation, useQueryClient } from '@tanstack/react-query';
import { crearParqueadero } from '../api/crearParqueaderoApi.ts';
import type { NuevoParqueaderoInput } from '../types/nuevoParqueadero.types.ts';

export function useCrearParqueadero() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (input: NuevoParqueaderoInput) => crearParqueadero(input),
        onSuccess: () => queryClient.invalidateQueries(),
    });
}