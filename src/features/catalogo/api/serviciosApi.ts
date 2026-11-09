import { supabase } from '../../../core/supabase/supabaseClient';
import type { Database } from '../../../core/types/database';
import type { Servicio } from '../types/servicio.types';

const COLUMNAS = 'id, parqueadero_id, nombre, precio, duracion_estimada_min, activo';

type FilaServicio = Pick<
  Database['public']['Tables']['servicio']['Row'],
  'id' | 'parqueadero_id' | 'nombre' | 'precio' | 'duracion_estimada_min' | 'activo'
>;

function aServicio(fila: FilaServicio): Servicio {
  return {
    id: fila.id,
    parqueaderoId: fila.parqueadero_id,
    nombre: fila.nombre,
    precio: Number(fila.precio),
    duracionMin: fila.duracion_estimada_min,
    activo: fila.activo,
  };
}

/** Servicios del parqueadero (activos e inactivos), en orden alfabético. */
export async function listarServicios(parqueaderoId: string): Promise<Servicio[]> {
  const { data, error } = await supabase
    .from('servicio')
    .select(COLUMNAS)
    .eq('parqueadero_id', parqueaderoId)
    .order('nombre', { ascending: true });

  if (error) {
    throw new Error('No se pudo cargar el catálogo de servicios.', { cause: error });
  }

  return (data ?? []).map(aServicio);
}

/**
 * La base no deja escribir en `servicio` a este usuario: falta el permiso (GRANT UPDATE) o la
 * política RLS de escritura. Pasa mientras no exista la Fase 2.
 */
export class ServicioSinPermisoError extends Error {
  constructor() {
    super('No tienes permiso para modificar servicios.');
    this.name = 'ServicioSinPermisoError';
  }
}

/** Traduce los errores de escritura de Supabase a errores que la pantalla entiende. */
function errorDeEscritura(error: { code?: string }, mensaje: string): Error {
  // 42501 = permission denied: falta el permiso (GRANT) o la política RLS de escritura.
  if (error.code === '42501') return new ServicioSinPermisoError();
  return new Error(mensaje, { cause: error });
}

/**
 * Activa o desactiva un servicio. Nunca se elimina (R-25): un servicio con solicitudes
 * conserva su historial y solo deja de ofrecerse a los conductores.
 */
export async function cambiarEstadoServicio(id: string, activo: boolean): Promise<Servicio> {
  const { data, error } = await supabase
    .from('servicio')
    .update({ activo })
    .eq('id', id)
    .select(COLUMNAS);

  if (error) throw errorDeEscritura(error, 'No se pudo actualizar el servicio.');

  // Con permiso de tabla pero sin política RLS de UPDATE, Supabase no da error: devuelve 0 filas.
  if (!data || data.length === 0) throw new ServicioSinPermisoError();

  return aServicio(data[0]);
}

export interface DatosServicio {
  nombre: string;
  precio: number;
  duracionMin: number;
}

/** Crea un servicio nuevo (queda activo). */
export async function crearServicio(
  parqueaderoId: string,
  datos: DatosServicio,
): Promise<Servicio> {
  const { data, error } = await supabase
    .from('servicio')
    .insert({
      parqueadero_id: parqueaderoId,
      nombre: datos.nombre.trim(),
      precio: datos.precio,
      duracion_estimada_min: datos.duracionMin,
      activo: true,
    })
    .select(COLUMNAS);

  if (error) throw errorDeEscritura(error, 'No se pudo crear el servicio.');
  if (!data || data.length === 0) throw new ServicioSinPermisoError();

  return aServicio(data[0]);
}

/**
 * Edita nombre, precio y duración. Cambiar el precio no altera las solicitudes existentes:
 * cada una guarda su propio `precio_pactado` en servicio_solicitado.
 */
export async function editarServicio(id: string, datos: DatosServicio): Promise<Servicio> {
  const { data, error } = await supabase
    .from('servicio')
    .update({
      nombre: datos.nombre.trim(),
      precio: datos.precio,
      duracion_estimada_min: datos.duracionMin,
    })
    .eq('id', id)
    .select(COLUMNAS);

  if (error) throw errorDeEscritura(error, 'No se pudo guardar el servicio.');
  if (!data || data.length === 0) throw new ServicioSinPermisoError();

  return aServicio(data[0]);
}
