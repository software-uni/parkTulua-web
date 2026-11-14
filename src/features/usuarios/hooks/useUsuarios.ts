import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  actualizarAsignacion,
  crearUsuario,
  listarAsignaciones,
  obtenerAsignacion,
  obtenerContextoAdmin,
} from '../api/usuariosApi';
import {
  UsuariosApiError,
  type ActualizarAsignacionInput,
  type NuevoUsuarioInput,
} from '../types/usuario.types';

export const usuariosKeys = {
  contexto: (parqueaderoId: string, asignacionId: string) =>
    ['usuarios', 'contexto', parqueaderoId, asignacionId] as const,
  asignaciones: (parqueaderoId: string) => ['usuarios', 'asignaciones', parqueaderoId] as const,
  asignacion: (parqueaderoId: string, asignacionId: string) =>
    ['usuarios', 'asignacion', parqueaderoId, asignacionId] as const,
};

/** No reintenta errores que no se resuelven reintentando (sin permiso / sin parqueadero). */
function reintentar(intentos: number, error: unknown): boolean {
  if (
    error instanceof UsuariosApiError &&
    (error.code === 'sin_permiso' || error.code === 'sin_parqueadero')
  ) {
    return false;
  }
  return intentos < 2;
}

export function useContextoAdmin(parqueaderoId: string | undefined, asignacionId: string | undefined) {
  return useQuery({
    queryKey: usuariosKeys.contexto(parqueaderoId ?? '', asignacionId ?? ''),
    queryFn: () => obtenerContextoAdmin(parqueaderoId as string, asignacionId as string),
    enabled: Boolean(parqueaderoId && asignacionId),
    staleTime: 5 * 60 * 1000,
    retry: reintentar,
  });
}

export function useAsignaciones(parqueaderoId: string | undefined) {
  return useQuery({
    queryKey: usuariosKeys.asignaciones(parqueaderoId ?? ''),
    queryFn: () => listarAsignaciones(parqueaderoId as string),
    enabled: Boolean(parqueaderoId),
    retry: reintentar,
  });
}

export function useCrearUsuario() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NuevoUsuarioInput) => crearUsuario(input),
    onSuccess: (_resultado, input) =>
      queryClient.invalidateQueries({ queryKey: usuariosKeys.asignaciones(input.parqueaderoId) }),
  });
}

export function useAsignacion(asignacionId: string | undefined, parqueaderoId: string | undefined) {
  return useQuery({
    queryKey: usuariosKeys.asignacion(parqueaderoId ?? '', asignacionId ?? ''),
    queryFn: () => obtenerAsignacion(asignacionId as string, parqueaderoId as string),
    enabled: Boolean(asignacionId && parqueaderoId),
    retry: reintentar,
  });
}

export function useActualizarAsignacion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ActualizarAsignacionInput) => actualizarAsignacion(input),
    // Refresca la lista y la pantalla de edición para que muestren el rol y estado nuevos.
    onSuccess: (_resultado, input) =>
      queryClient.invalidateQueries({ queryKey: usuariosKeys.asignaciones(input.parqueaderoId) }),
  });
}