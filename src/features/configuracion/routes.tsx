import type { RouteObject } from 'react-router';
import { ConfiguracionPage } from './pages/ConfiguracionPage';

/** Rutas de Admin · Configuración (F-16 / UNI-62). Se montan dentro del layout del administrador. */
export const configuracionRoutes: RouteObject = {
  path: 'configuracion',
  children: [{ index: true, element: <ConfiguracionPage /> }],
};
