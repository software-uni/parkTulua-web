import type { RouteObject } from 'react-router';
import { QrEntradaPage } from './pages/QrEntradaPage';

export const qrEntradaRoutes: RouteObject = {
  path: 'qr',
  element: <QrEntradaPage />,
};
