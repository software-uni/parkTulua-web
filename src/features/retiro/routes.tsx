import type { RouteObject } from 'react-router';
import { VerificarRetiroPage } from './pages/VerificarRetiroPage';

export const retiroRoutes: RouteObject = {
  path: 'verificar-retiro',
  element: <VerificarRetiroPage />,
};