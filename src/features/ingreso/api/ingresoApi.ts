import { supabase } from '../../../core/supabase/supabaseClient';
import type { MotivoIngresoRechazado, ResultadoIngreso } from '../types/ingreso.types';

const MOTIVOS: readonly string[] = [
  'qr_invalido', 'qr_ya_usado', 'reserva_cancelada', 'reserva_vencida',
  'reserva_no_activa', 'codigo_invalido', 'formato_invalido',
];

const ERROR_GENERAL = 'No pudimos registrar el ingreso. Intenta de nuevo.';

function aResultado(data: unknown): ResultadoIngreso {
  const r = (data ?? {}) as Record<string, unknown>;
  if (r.ok === true) {
    return { ok: true, estanciaId: String(r.estancia_id), horaEntrada: String(r.hora_entrada) };
  }
  const motivo = String(r.motivo);
  if (!MOTIVOS.includes(motivo)) throw new Error(ERROR_GENERAL);
  return { ok: false, motivo: motivo as MotivoIngresoRechazado };
}

function errorDe(error: { code?: string }): Error {
  if (error.code === '28000') return new Error('Tu sesión expiró. Vuelve a iniciar sesión.', { cause: error });
  if (error.code === 'P0002') return new Error('No encontramos tu parqueadero.', { cause: error });
  return new Error(ERROR_GENERAL, { cause: error });
}

/** Registra el ingreso con el texto leído del QR. Al aceptarlo, Supabase activa el código de retiro. */
export async function ingresarConQr(qr: string): Promise<ResultadoIngreso> {
  const { data, error } = await supabase.rpc('escanear_qr_ingreso', { p_qr: qr });
  if (error) throw errorDe(error);
  return aResultado(data);
}

/** Lo mismo, con el código de 8 caracteres que el conductor ve junto a su QR. */
export async function ingresarConCodigoManual(
  parqueaderoId: string,
  codigo: string,
): Promise<ResultadoIngreso> {
  const { data, error } = await supabase.rpc('ingresar_con_codigo_manual', {
    p_parqueadero_id: parqueaderoId,
    p_codigo: codigo,
  });
  if (error) throw errorDe(error);
  return aResultado(data);
}