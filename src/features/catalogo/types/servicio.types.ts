import type { Database } from '../../../core/types/database';

type ServicioRow = Database['public']['Tables']['servicio']['Row'];

export interface Servicio {
  id: ServicioRow['id'];
  parqueaderoId: string;
  nombre: string;
  /** Pesos colombianos, sin decimales. */
  precio: number;
  /** null si el servicio no tiene duración definida. */
  duracionMin: number | null;
  activo: boolean;
}
