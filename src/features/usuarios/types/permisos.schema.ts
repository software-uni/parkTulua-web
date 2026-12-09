import { z } from 'zod';
import {
    MODULOS_PERMISO,
    NIVELES_PERMISO,
    tieneAlgunAcceso,
    type PermisosPersonalizados,
} from './permisos.types';

export function sonPermisosValidos(valor: unknown): valor is PermisosPersonalizados {
    if (typeof valor !== 'object' || valor === null) return false;
    const objeto = valor as Record<string, unknown>;
    return MODULOS_PERMISO.every(({ id }) => {
        const nivel = objeto[id];
        return typeof nivel === 'string' && (NIVELES_PERMISO as readonly string[]).includes(nivel);
    });
}

export const permisosSchema = z.custom<PermisosPersonalizados>(sonPermisosValidos, {
    error: 'Revisa los permisos.',
});

export const MENSAJE_SIN_ACCESO = 'Da acceso al menos a un módulo.';

/** Para usar en .refine(): un rol personalizado necesita acceso a algún módulo. */
export function permisosCumplenRol(valores: {
    rol: string;
    permisos: PermisosPersonalizados;
}): boolean {
    return valores.rol !== 'personalizado' || tieneAlgunAcceso(valores.permisos);
}