import type { RouteObject } from 'react-router';
import { ReservasPage } from './pages/ReservasPage';

export const reservasRoutes: RouteObject = {
  path: 'reservas',
  element: <ReservasPage />,
};