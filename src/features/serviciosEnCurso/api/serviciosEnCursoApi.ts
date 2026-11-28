import { supabase } from '../../../core/supabase/supabaseClient';
import { TAMANO_PAGINA } from '../lib/estados';
import type {
  EstadoServicioActivo,
  EstadoSolicitud,
  FiltroEstadoSolicitud,
  PaginaServicios,
  ServicioEnCurso,
} from '../types/serviciosEnCurso.types';

 
const COLUMNAS = [
  'id',
  'parqueadero_id',
  'estado',
  'created_at',
  'servicio:servicio!servicio_solicitado_servicio_coherente(nombre, duracion_estimada_min)',
  'estancia:estancia!servicio_solicitado_estancia_coherente(vehiculo(tipo_vehiculo(nombre)))',
  'reserva:reserva!servicio_solicitado_reserva_coherente(vehiculo(tipo_vehiculo(nombre)))',
].join(', ');

const ESTADOS_ACTIVOS: EstadoServicioActivo[] = ['en_espera', 'en_proceso'];

/** Un servicio desactivado solo lo lee el propietario (RLS): al resto le llega sin nombre. */
const NOMBRE_NO_DISPONIBLE = 'Servicio no disponible';

interface Origen {
  vehiculo: { tipo_vehiculo: { nombre: string } | null } | null;
}

interface FilaSolicitud {
  id: string;
  parqueadero_id: string;
  estado: EstadoServicioActivo;
  created_at: string;
  servicio: { nombre: string; duracion_estimada_min: number | null } | null;
  estancia: Origen | null;
  reserva: Origen | null;
}

function tipoDeVehiculo(origen: Origen | null): string | null {
  return origen?.vehiculo?.tipo_vehiculo?.nombre ?? null;
}

function aServicioEnCurso(fila: FilaSolicitud): ServicioEnCurso {
  return {
    id: fila.id,
    parqueaderoId: fila.parqueadero_id,
    nombre: fila.servicio?.nombre ?? NOMBRE_NO_DISPONIBLE,
    tipoVehiculo: tipoDeVehiculo(fila.estancia) ?? tipoDeVehiculo(fila.reserva),
    duracionMin: fila.servicio?.duracion_estimada_min ?? null,
    estado: fila.estado,
    creadoEn: fila.created_at,
  };
}

/** Una página de servicios pedidos que siguen en espera o en proceso (en proceso primero). */
export async function listarServiciosEnCurso(
  parqueaderoId: string,
  filtro: FiltroEstadoSolicitud,
  pagina: number,
): Promise<PaginaServicios> {
  const desde = (pagina - 1) * TAMANO_PAGINA;
  const { data, error, count } = await supabase
    .from('servicio_solicitado')
    .select(COLUMNAS, { count: 'exact' })
    .eq('parqueadero_id', parqueaderoId)
    .in('estado', filtro === 'todos' ? ESTADOS_ACTIVOS : [filtro])
    // 'en_proceso' va después de 'en_espera' alfabéticamente: en descendente sale primero.
    .order('estado', { ascending: false })
    .order('created_at', { ascending: true })
    .order('id', { ascending: true })
    .range(desde, desde + TAMANO_PAGINA - 1);

  // Página más allá del final (por ejemplo, justo después de completar el último servicio de ella).
  if (error?.code === 'PGRST103') return { servicios: [], total: 0 };
  if (error) {
    throw new Error('No se pudieron cargar los servicios en curso.', { cause: error });
  }

  // El tipo se declara aquí: la lectura anidada con alias es más rica de lo que infiere el cliente.
  return {
    servicios: ((data ?? []) as unknown as FilaSolicitud[]).map(aServicioEnCurso),
    total: count ?? 0,
  };
}

async function contarEstado(parqueaderoId: string, estado: EstadoServicioActivo): Promise<number> {
  const { count, error } = await supabase
    .from('servicio_solicitado')
    .select('id', { count: 'exact', head: true })
    .eq('parqueadero_id', parqueaderoId)
    .eq('estado', estado);

  if (error) {
    throw new Error('No se pudieron contar los servicios en curso.', { cause: error });
  }
  return count ?? 0;
}

/** Cuántos servicios hay por filtro, sin traer las filas (para los chips y el total). */
export async function contarServiciosEnCurso(
  parqueaderoId: string,
): Promise<Record<FiltroEstadoSolicitud, number>> {
  const [enProceso, enEspera] = await Promise.all([
    contarEstado(parqueaderoId, 'en_proceso'),
    contarEstado(parqueaderoId, 'en_espera'),
  ]);
  return { todos: enProceso + enEspera, en_proceso: enProceso, en_espera: enEspera };
}
 
function errorDeCambio(error: { code?: string }): Error {
  switch (error.code) {
    case '28000':
      return new Error('Tu sesión expiró. Vuelve a iniciar sesión.', { cause: error });
    case 'P0002':
      return new Error('Esta solicitud ya no está disponible.', { cause: error });
    case '23514':
      return new Error('El estado de este servicio ya cambió. Actualizamos la lista.', {
        cause: error,
      });
    default:
      return new Error('No se pudo cambiar el estado del servicio.', { cause: error });
  }
}

 
export async function cambiarEstadoSolicitud(
  id: string,
  estado: Exclude<EstadoSolicitud, 'en_espera'>,
): Promise<void> {
  const { error } = await supabase.rpc('cambiar_estado_servicio', {
    p_servicio_solicitado_id: id,
    p_estado: estado,
  });

  if (error) throw errorDeCambio(error);
}
