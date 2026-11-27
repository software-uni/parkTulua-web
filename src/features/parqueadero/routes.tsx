import type { RouteObject } from 'react-router';
import { NuevoParqueaderoPage } from './pages/NuevoParqueaderoPage';
import { PerfilParqueaderoPage } from './pages/PerfilParqueaderoPage';

export const parqueaderoRoutes: RouteObject[] = [
  {
    path: 'perfil',
    element: <PerfilParqueaderoPage />,
  },
  {
    path: 'perfil/nuevo',
    element: <NuevoParqueaderoPage />,
  },
];