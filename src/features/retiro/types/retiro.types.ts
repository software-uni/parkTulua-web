/** Un vehículo que está dentro y todavía no ha salido. */
export interface EstanciaPorRetirar {
  id: string;
  placa: string | null;
  tipoVehiculo: string;
  horaEntrada: string;
}

export type MotivoRechazo =
  | 'formato_invalido'
  | 'estancia_finalizada'
  | 'sin_codigo_activo'
  | 'bloqueado'
  | 'codigo_incorrecto';

export type ResultadoRetiro =
  | { ok: true; horaSalida: string; horasCobradas: number; valorParqueo: number | null }
  | {
      ok: false;
      motivo: MotivoRechazo;
      /** Solo con «codigo_incorrecto». */
      intentosRestantes: number | null;
      /** Solo con «bloqueado». */
      reintentarEnMin: number | null;
    };