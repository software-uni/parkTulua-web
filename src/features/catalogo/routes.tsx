import type { RouteObject } from 'react-router';
import { CatalogoPage } from './pages/CatalogoPage';

/** Rutas de Admin · Catálogo de servicios (F-14 / UNI-60). Se montan dentro del layout del administrador. */
export const catalogoRoutes: RouteObject = {
  path: 'catalogo',
  children: [{ index: true, element: <CatalogoPage /> }],
};
