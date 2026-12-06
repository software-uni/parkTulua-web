import {
  CalendarDays,
  Clock,
  CreditCard,
  LayoutGrid,
  List,
  MapPin,
  QrCode,
  ScanLine,
  ShieldCheck,
  SlidersHorizontal,
  User,
  type LucideIcon,
} from 'lucide-react'
import type { Rol } from '../auth/types/auth.types'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Roles que ven esta opción. Si no se pone, la ven todos. */
  roles?: Rol[]
}

// Mismas secciones y orden del menú en Figma (Administrador web 2.0).
export const OPERACION: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid },
  { to: '/reservas', label: 'Reservas', icon: CalendarDays },
  { to: '/servicios', label: 'Servicios en curso', icon: Clock },
  { to: '/verificar-retiro', label: 'Verificar retiro', icon: ShieldCheck },
  { to: '/ingreso', label: 'Registrar ingreso', icon: ScanLine },
  { to: '/pagos', label: 'Pagos', icon: CreditCard },
]

// Roles que ven y pueden entrar a Usuarios y Perfil del parqueadero.
// Catálogo, QR y Configuración los ven todos los roles del personal.
export const ROLES_GESTION: Rol[] = ['propietario', 'supervisor']

export const ADMINISTRACION: NavItem[] = [
  { to: '/usuarios', label: 'Usuarios', icon: User, roles: ROLES_GESTION },
  { to: '/perfil', label: 'Perfil del parqueadero', icon: MapPin, roles: ROLES_GESTION },
  { to: '/catalogo', label: 'Catálogo de servicios', icon: List },
  { to: '/qr', label: 'QR de entrada', icon: QrCode },
  { to: '/configuracion', label: 'Configuración', icon: SlidersHorizontal },
]

/** Opciones del menú que puede ver el rol indicado. */
export function visiblePara(items: NavItem[], rol: Rol): NavItem[] {
  return items.filter((item) => !item.roles || item.roles.includes(rol))
}

export function tituloDe(pathname: string): string {
  const items = [...OPERACION, ...ADMINISTRACION]
  const item = items.find(({ to }) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)))
  return item?.label ?? 'Park Tuluá'
}
