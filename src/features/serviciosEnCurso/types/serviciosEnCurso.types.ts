
export type EstadoSolicitud = 'en_espera' | 'en_proceso' | 'completado';


export type EstadoServicioActivo = Exclude<EstadoSolicitud, 'completado'>;

export type FiltroEstadoSolicitud = 'todos' | EstadoServicioActivo;


export interface ServicioEnCurso {
  id: string;
  parqueaderoId: string;
  nombre: string;
  
  tipoVehiculo: string | null;
  duracionMin: number | null;
  estado: EstadoServicioActivo;
   
  creadoEn: string;
}

/** Una página de la lista, con el total de servicios que cumplen el filtro. */
export interface PaginaServicios {
  servicios: ServicioEnCurso[];
  total: number;
}
