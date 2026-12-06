import type { RouteObject } from 'react-router';
import { RegistrarIngresoPage } from './pages/RegistrarIngresoPage';

export const ingresoRoutes: RouteObject = {
  path: 'ingreso',
  element: <RegistrarIngresoPage />,
};
