import { inicioDelDia } from '../../../core/lib/formatear';
import { supabase } from '../../../core/supabase/supabaseClient';
import type { EstadoReserva, Reserva } from '../types/reserva.types';

const COLUMNAS =
  'id, estado, created_at, vence_en, duracion_estimada_min, usuario_id, vehiculo ( placa, tipo_vehiculo ( nombre ) )';

const MENSAJE_ERROR = 'No pudimos cargar las reservas.';

function estadoDe(estado: string, estaDentro: boolean): EstadoReserva {
  if (estado === 'pendiente' || estado === 'confirmada') return 'por_llegar';
  if (estado === 'utilizada') return estaDentro ? 'dentro' : 'finalizada';
  return estado === 'cancelada' ? 'cancelada' : 'vencida';
}

/** Reservas de hoy, más las que siguen activas aunque se hayan creado antes. */
export async function listarReservas(parqueaderoId: string): Promise<Reserva[]> {
  // 1. Quién está dentro ahora (puede venir de una reserva de ayer).
  const dentro = await supabase
    .from('estancia')
    .select('reserva_id')
    .eq('parqueadero_id', parqueaderoId)
    .eq('estado', 'en_curso')
    .not('reserva_id', 'is', null);

  if (dentro.error) throw new Error(MENSAJE_ERROR, { cause: dentro.error });

  const idsDentro = dentro.data.flatMap((fila) => (fila.reserva_id ? [fila.reserva_id] : []));

  // 2. Las reservas: creadas hoy, por llegar, o con el vehículo todavía dentro.
  const condiciones = [
    `created_at.gte.${inicioDelDia().toISOString()}`,
    'estado.in.(pendiente,confirmada)',
  ];
  if (idsDentro.length > 0) condiciones.push(`id.in.(${idsDentro.join(',')})`);

  const reservas = await supabase
    .from('reserva')
    .select(COLUMNAS)
    .eq('parqueadero_id', parqueaderoId)
    .or(condiciones.join(','))
    .order('created_at', { ascending: true });

  if (reservas.error) throw new Error(MENSAJE_ERROR, { cause: reservas.error });
  if (reservas.data.length === 0) return [];

  // 3. Las horas de entrada y salida de esas reservas.
  const estancias = await supabase
    .from('estancia')
    .select('id, reserva_id, estado, hora_entrada, hora_salida')
    .eq('parqueadero_id', parqueaderoId)
    .in('reserva_id', reservas.data.map((fila) => fila.id));

  if (estancias.error) throw new Error(MENSAJE_ERROR, { cause: estancias.error });

  const porReserva = new Map(estancias.data.map((fila) => [fila.reserva_id, fila]));

  return reservas.data.map((fila) => {
    const estancia = porReserva.get(fila.id);
    return {
      id: fila.id,
      placa: fila.vehiculo?.placa ?? null,
      tipoVehiculo: fila.vehiculo?.tipo_vehiculo?.nombre ?? 'Vehículo',
      estado: estadoDe(fila.estado, estancia?.estado === 'en_curso'),
      creadaEn: fila.created_at,
      venceEn: fila.vence_en,
      duracionMin: fila.duracion_estimada_min,
      conCuenta: fila.usuario_id !== null,
      estanciaId: estancia?.id ?? null,
      horaEntrada: estancia?.hora_entrada ?? null,
      horaSalida: estancia?.hora_salida ?? null,
    };
  });
}