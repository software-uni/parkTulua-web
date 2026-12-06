import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  BrowserRouter,
  Navigate,
  useRoutes,
  type RouteObject,
} from "react-router";
import { AuthProvider } from "./features/auth";
import LoginPage from "./features/auth/pages/LoginPage";
import {
  PublicOnly,
  RequirePlatformAdmin,
  RequireRole,
  RequireStaff,
} from "./features/auth/components/RouteGuards";
import AppShell from "./features/shell/AppShell";
import {
  ADMINISTRACION,
  OPERACION,
  ROLES_GESTION,
} from "./features/shell/navigation";
import PlaceholderPage from "./features/shell/PlaceholderPage";
import { DashboardPage } from "./features/dashboard/pages/DashboardPage";
import { usuariosRoutes } from "./features/usuarios/routes";
import { configuracionRoutes } from "./features/configuracion/routes";
import { catalogoRoutes } from "./features/catalogo/routes";
import { serviciosEnCursoRoutes } from "./features/serviciosEnCurso/routes";
import { parqueaderoRoutes } from "./features/parqueadero/routes";
import { pagosRoutes } from "./features/pagos/routes";
import { qrEntradaRoutes } from "./features/qrEntrada/routes";
import { reservasRoutes } from "./features/reservas/routes";
import { retiroRoutes } from "./features/retiro/routes"; 
import { ingresoRoutes } from "./features/ingreso/routes";
import { Toaster } from "sonner";

const queryClient = new QueryClient();

// Carga diferida (lazy load): El código del panel solo se descarga si alguien entra a /plataforma
const CrearPropietarioPage = lazy(
  () => import("./features/plataforma/pages/CrearPropietarioPage"),
);

// Usuarios viene de su propia feature (F-7). El resto son marcadores hasta su historia.
const rutasOperacion: RouteObject[] = [
  reservasRoutes,
  retiroRoutes,
  ingresoRoutes, 
   // nuevo: la pantalla real
  serviciosEnCursoRoutes,
  ...pagosRoutes,
  ...OPERACION.filter(
    ({ to }) =>
      to !== "/" &&
      to !== "/reservas" && 
      to !== "/ingreso" &&
      to !== "/verificar-retiro" &&
      to !== "/servicios" &&
      to !== "/pagos",
      
  ).map(({ to }) => ({
    path: to,
    element: <PlaceholderPage />,
  })),
];
// Usuarios y Perfil: solo propietario y supervisor.
const rutasGestion: RouteObject[] = [usuariosRoutes, ...parqueaderoRoutes];

// Catálogo, QR y Configuración: todos los roles del personal.
const rutasAdministracion: RouteObject[] = [
  catalogoRoutes,
  qrEntradaRoutes,
  configuracionRoutes,
  ...ADMINISTRACION.filter(
    ({ to }) =>
      to !== "/usuarios" &&
      to !== "/catalogo" &&
      to !== "/qr" &&
      to !== "/configuracion" &&
      to !== "/perfil",
  ).map(({ to }) => ({
    path: to,
    element: <PlaceholderPage />,
  })),
];

const rutas: RouteObject[] = [
  {
    element: <PublicOnly />,
    children: [{ path: "/login", element: <LoginPage /> }],
  },

  // Ruta de Plataforma (Independiente del AppShell y del Guard de personal)
  {
    element: <RequirePlatformAdmin />,
    children: [
      {
        path: "/plataforma",
        element: (
          <Suspense
            fallback={
              <div className="flex h-screen w-full items-center justify-center font-medium text-neutro-600">
                Cargando panel de plataforma...
              </div>
            }
          >
            <CrearPropietarioPage />
          </Suspense>
        ),
      },
    ],
  },

  {
    element: <RequireStaff />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <DashboardPage /> },
          ...rutasOperacion,
          {
            element: <RequireRole roles={ROLES_GESTION} />,
            children: rutasGestion,
          },
          ...rutasAdministracion,
        ],
      },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
];

function Rutas() {
  return useRoutes(rutas);
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Rutas />
        </AuthProvider>
        <Toaster richColors closeButton position="top-right" />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
