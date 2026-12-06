export type MotivoIngresoRechazado =
  | 'qr_invalido'
  | 'qr_ya_usado'
  | 'reserva_cancelada'
  | 'reserva_vencida'
  | 'reserva_no_activa'
  | 'codigo_invalido'
  | 'formato_invalido';

export type ResultadoIngreso =
  | { ok: true; estanciaId: string; horaEntrada: string }
  | { ok: false; motivo: MotivoIngresoRechazado };