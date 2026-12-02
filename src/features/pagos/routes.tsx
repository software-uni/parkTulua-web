import type { RouteObject } from 'react-router';
import { PagosPage } from './pages/PagosPage';

export const pagosRoutes: RouteObject[] = [
    {
        path: 'pagos',
        element: <PagosPage />,
    },
];