import type {
  EstadoServicioActivo,
  EstadoSolicitud,
  FiltroEstadoSolicitud,
  ServicioEnCurso,
} from '../types/serviciosEnCurso.types';

export const ETIQUETA_ESTADO: Record<EstadoServicioActivo, string> = {
  en_proceso: 'En proceso',
  en_espera: 'En espera',
};

 
const ORDEN: Record<EstadoServicioActivo, number> = { en_proceso: 0, en_espera: 1 };

export function siguienteEstado(estado: EstadoServicioActivo): Exclude<EstadoSolicitud, 'en_espera'> {
  return estado === 'en_espera' ? 'en_proceso' : 'completado';
}
 
export function ordenarServicios(lista: readonly ServicioEnCurso[]): ServicioEnCurso[] {
  return [...lista].sort(
    (a, b) => ORDEN[a.estado] - ORDEN[b.estado] || Date.parse(a.creadoEn) - Date.parse(b.creadoEn),
  );
}

export function coincide(servicio: ServicioEnCurso, filtro: FiltroEstadoSolicitud): boolean {
  return filtro === 'todos' || servicio.estado === filtro;
}

export function contarPorFiltro(
  lista: readonly ServicioEnCurso[],
): Record<FiltroEstadoSolicitud, number> {
  return {
    todos: lista.length,
    en_proceso: lista.filter((s) => s.estado === 'en_proceso').length,
    en_espera: lista.filter((s) => s.estado === 'en_espera').length,
  };
}

 
export function textoCantidad(cantidad: number): string {
  return `${cantidad} ${cantidad === 1 ? 'servicio activo' : 'servicios activos'}`;
}
