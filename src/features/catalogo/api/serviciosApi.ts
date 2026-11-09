import { supabase } from '../../../core/supabase/supabaseClient';
import type { Servicio } from '../types/servicio.types';

/** Servicios del parqueadero (activos e inactivos), en orden alfabético. */
export async function listarServicios(parqueaderoId: string): Promise<Servicio[]> {
  const { data, error } = await supabase
    .from('servicio')
    .select('id, parqueadero_id, nombre, precio, duracion_estimada_min, activo')
    .eq('parqueadero_id', parqueaderoId)
    .order('nombre', { ascending: true });

  if (error) {
    throw new Error('No se pudo cargar el catálogo de servicios.', { cause: error });
  }

  return (data ?? []).map((fila) => ({
    id: fila.id,
    parqueaderoId: fila.parqueadero_id,
    nombre: fila.nombre,
    precio: Number(fila.precio),
    duracionMin: fila.duracion_estimada_min,
    activo: fila.activo,
  }));
}
