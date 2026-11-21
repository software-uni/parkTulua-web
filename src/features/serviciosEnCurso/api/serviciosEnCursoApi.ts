import { supabase } from '../../../core/supabase/supabaseClient';
import type {
  EstadoServicioActivo,
  EstadoSolicitud,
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

/** Servicios pedidos en el parqueadero que siguen en espera o en proceso. */
export async function listarServiciosEnCurso(parqueaderoId: string): Promise<ServicioEnCurso[]> {
  const { data, error } = await supabase
    .from('servicio_solicitado')
    .select(COLUMNAS)
    .eq('parqueadero_id', parqueaderoId)
    .in('estado', ESTADOS_ACTIVOS)
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error('No se pudieron cargar los servicios en curso.', { cause: error });
  }

  // El tipo se declara aquí: la lectura anidada con alias es más rica de lo que infiere el cliente.
  return ((data ?? []) as unknown as FilaSolicitud[]).map(aServicioEnCurso);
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
