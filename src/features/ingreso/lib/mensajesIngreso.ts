import type { MotivoIngresoRechazado } from '../types/ingreso.types';

const MENSAJES: Record<MotivoIngresoRechazado, string> = {
  qr_invalido: 'Este QR no es válido para tu parqueadero.',
  qr_ya_usado: 'Este QR ya se usó. El vehículo ya ingresó.',
  reserva_cancelada: 'La reserva fue cancelada.',
  reserva_vencida: 'La reserva venció. El conductor debe reservar de nuevo.',
  reserva_no_activa: 'Esta reserva ya no está activa.',
  codigo_invalido: 'El código no corresponde a ninguna reserva activa.',
  formato_invalido: 'El código debe tener 8 caracteres.',
};

export function mensajeDeIngresoRechazado(motivo: MotivoIngresoRechazado): string {
  return MENSAJES[motivo];
}

export const LONGITUD_CODIGO_MANUAL = 8;