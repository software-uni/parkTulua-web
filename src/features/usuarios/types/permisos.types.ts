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

/** Nivel de acceso por módulo. Es lo que se guarda en PERMISO_MODULO para el rol personalizado. */
export type PermisosPersonalizados = Record<ModuloPermiso, NivelPermiso>;

/** Punto de partida al elegir «Personalizado»: todo sin acceso. Copiar antes de editar. */
export const PERMISOS_PERSONALIZADO_INICIAL: PermisosPersonalizados = Object.fromEntries(
    MODULOS_PERMISO.map(({ id }) => [id, 'sin-acceso']),
) as PermisosPersonalizados;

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
 * (según la descripción del rol). Personalizado no tiene permisos fijos: se definen en la matriz
 * editable; aquí solo figura el punto de partida.
 */
export const PERMISOS_POR_ROL: Record<RolPersonal, Record<ModuloPermiso, NivelPermiso>> = {
    propietario: TODO_EDITAR,
    operador: OPERADOR,
    supervisor: { ...OPERADOR, pagos: 'ver', usuarios: 'ver', perfil: 'ver' },
    personalizado: PERMISOS_PERSONALIZADO_INICIAL,
};

function esModulo(valor: string): valor is ModuloPermiso {
    return MODULOS_PERMISO.some(({ id }) => id === valor);
}

function esNivel(valor: string): valor is NivelPermiso {
    return (NIVELES_PERMISO as readonly string[]).includes(valor);
}

/** true si al menos un módulo tiene acceso (un rol personalizado sin ningún acceso no sirve). */
export function tieneAlgunAcceso(permisos: PermisosPersonalizados): boolean {
    return MODULOS_PERMISO.some(({ id }) => permisos[id] !== 'sin-acceso');
}

/** Arma la matriz completa a partir de las filas de PERMISO_MODULO; lo que falte queda sin acceso. */
export function permisosDesdeFilas(
    filas: ReadonlyArray<{ modulo: string; nivel: string }>,
): PermisosPersonalizados {
    const permisos: PermisosPersonalizados = { ...PERMISOS_PERSONALIZADO_INICIAL };
    for (const fila of filas) {
        if (esModulo(fila.modulo) && esNivel(fila.nivel)) {
            permisos[fila.modulo] = fila.nivel;
        }
    }
    return permisos;
}