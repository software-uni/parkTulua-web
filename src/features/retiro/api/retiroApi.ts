import { supabase } from '../../../core/supabase/supabaseClient';
import type { EstanciaPorRetirar, MotivoRechazo, ResultadoRetiro } from '../types/retiro.types';

const MOTIVOS: readonly string[] = [
  'formato_invalido',
  'estancia_finalizada',
  'sin_codigo_activo',
  'bloqueado',
  'codigo_incorrecto',
];

/** Vehículos dentro del parqueadero, del que lleva más tiempo al que llegó último. */
export async function listarPorRetirar(parqueaderoId: string): Promise<EstanciaPorRetirar[]> {
  const { data, error } = await supabase
    .from('estancia')
    .select('id, hora_entrada, vehiculo ( placa, tipo_vehiculo ( nombre ) )')
    .eq('parqueadero_id', parqueaderoId)
    .eq('estado', 'en_curso')
    .order('hora_entrada', { ascending: true });

  if (error) throw new Error('No pudimos cargar los vehículos por retirar.', { cause: error });

  return data.map((fila) => ({
    id: fila.id,
    placa: fila.vehiculo?.placa ?? null,
    tipoVehiculo: fila.vehiculo?.tipo_vehiculo?.nombre ?? 'Vehículo',
    horaEntrada: fila.hora_entrada,
  }));
}

function numeroODefecto(valor: unknown): number | null {
  return typeof valor === 'number' ? valor : null;
}

/**
 * Valida el código en Supabase (`validar_codigo_retiro`) y, si es correcto, cierra la estancia.
 * Un código malo no es un error técnico: vuelve como resultado para mostrarlo en pantalla.
 */
export async function confirmarSalida(estanciaId: string, codigo: string): Promise<ResultadoRetiro> {
  const { data, error } = await supabase.rpc('validar_codigo_retiro', {
    p_estancia_id: estanciaId,
    p_codigo: codigo,
  });

  if (error) {
    const mensaje =
      error.code === '28000'
        ? 'Tu sesión expiró. Vuelve a iniciar sesión.'
        : error.code === 'P0002'
          ? 'No encontramos este vehículo en tu parqueadero.'
          : 'No pudimos confirmar la salida. Intenta de nuevo.';
    throw new Error(mensaje, { cause: error });
  }

  const respuesta = (data ?? {}) as Record<string, unknown>;

  if (respuesta.ok === true) {
    return {
      ok: true,
      horaSalida: String(respuesta.hora_salida),
      horasCobradas: numeroODefecto(respuesta.horas_cobradas) ?? 0,
      valorParqueo: numeroODefecto(respuesta.valor_parqueo),
    };
  }

  const motivo = String(respuesta.motivo);
  if (!MOTIVOS.includes(motivo)) {
    throw new Error('No pudimos confirmar la salida. Intenta de nuevo.');
  }
  return {
    ok: false,
    motivo: motivo as MotivoRechazo,
    intentosRestantes: numeroODefecto(respuesta.intentos_restantes),
    reintentarEnMin: numeroODefecto(respuesta.reintentar_en_min),
  };
}