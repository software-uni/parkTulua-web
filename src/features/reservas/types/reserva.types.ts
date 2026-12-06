export type EstadoReserva = 'por_llegar' | 'dentro' | 'finalizada' | 'cancelada' | 'vencida';

export type FiltroReservas = 'todas' | 'dentro' | 'por_llegar';

export interface Reserva {
  id: string;
  placa: string | null;
  tipoVehiculo: string;
  estado: EstadoReserva;
  creadaEn: string;
  /** Hora límite para llegar. */
  venceEn: string;
  duracionMin: number;
  conCuenta: boolean;
  /** null mientras el vehículo no haya entrado. */
  estanciaId: string | null;
  horaEntrada: string | null;
  horaSalida: string | null;
}