import type {
  EstadoServicioActivo,
  EstadoSolicitud,
  FiltroEstadoSolicitud,
} from '../types/serviciosEnCurso.types';

export const ETIQUETA_ESTADO: Record<EstadoServicioActivo, string> = {
  en_proceso: 'En proceso',
  en_espera: 'En espera',
};

/** Servicios que se muestran por página. */
export const TAMANO_PAGINA = 10;

export const CONTEOS_VACIOS: Record<FiltroEstadoSolicitud, number> = {
  todos: 0,
  en_proceso: 0,
  en_espera: 0,
};

export function siguienteEstado(estado: EstadoServicioActivo): Exclude<EstadoSolicitud, 'en_espera'> {
  return estado === 'en_espera' ? 'en_proceso' : 'completado';
}

export function totalPaginas(total: number): number {
  return Math.max(1, Math.ceil(total / TAMANO_PAGINA));
}

export function textoCantidad(cantidad: number): string {
  return `${cantidad} ${cantidad === 1 ? 'servicio activo' : 'servicios activos'}`;
}
