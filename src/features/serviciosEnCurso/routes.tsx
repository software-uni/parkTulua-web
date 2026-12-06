import type { RouteObject } from 'react-router';
import { ServiciosEnCursoPage } from './pages/ServiciosEnCursoPage';

export const serviciosEnCursoRoutes: RouteObject = {
  path: 'servicios',
  children: [{ index: true, element: <ServiciosEnCursoPage /> }],
};
