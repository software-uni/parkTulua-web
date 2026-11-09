import type { RolPersonal } from './usuario.types';

/** Módulos del panel, en el mismo orden que la tabla de permisos del diseño. */
export const MODULOS_PERMISO = [
    { id: 'dashboard', etiqueta: 'Dashboard' },
    { id: 'reservas', etiqueta: 'Reservas' },
    { id: 'servicios', etiqueta: 'Servicios en curso' },
    { id: 'verificar-retiro', etiqueta: 'Verificar retiro' },
    { id: 'pagos', etiqueta: 'Pagos' },
    { id: 'usuarios', etiqueta: 'Usuarios' },
    { id: 'perfil', etiqueta: 'Perfil del parqueadero' },
    { id: 'catalogo', etiqueta: 'Catálogo de servicios' },
    { id: 'qr', etiqueta: 'QR de entrada' },
    { id: 'configuracion', etiqueta: 'Configuración' },
] as const;

export type ModuloPermiso = (typeof MODULOS_PERMISO)[number]['id'];
export type NivelPermiso = 'sin-acceso' | 'ver' | 'editar';

export const NIVELES_PERMISO: readonly NivelPermiso[] = ['sin-acceso', 'ver', 'editar'];

export const ETIQUETA_NIVEL: Record<NivelPermiso, string> = {
    'sin-acceso': 'Sin acceso',
    ver: 'Ver',
    editar: 'Editar',
};

const TODO_EDITAR = Object.fromEntries(
    MODULOS_PERMISO.map(({ id }) => [id, 'editar']),
) as Record<ModuloPermiso, NivelPermiso>;

const OPERADOR: Record<ModuloPermiso, NivelPermiso> = {
    dashboard: 'ver',
    reservas: 'editar',
    servicios: 'editar',
    'verificar-retiro': 'editar',
    pagos: 'ver',
    usuarios: 'sin-acceso',
    perfil: 'sin-acceso',
    catalogo: 'ver',
    qr: 'ver',
    configuracion: 'sin-acceso',
};

/**
 * Permisos habituales de cada rol, solo como REFERENCIA (no se editan uno a uno).
 * Operador sale del diseño de Figma. Supervisor = Operador + consulta de pagos, usuarios y perfil
 * (según la descripción del rol). Por ratificar con D-ER3-12 (UNI-15).
 */
export const PERMISOS_POR_ROL: Record<RolPersonal, Record<ModuloPermiso, NivelPermiso>> = {
    propietario: TODO_EDITAR,
    operador: OPERADOR,
    supervisor: { ...OPERADOR, pagos: 'ver', usuarios: 'ver', perfil: 'ver' },
};