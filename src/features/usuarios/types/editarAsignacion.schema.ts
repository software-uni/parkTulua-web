import { z } from 'zod';
import { MENSAJE_SIN_ACCESO, permisosCumplenRol, permisosSchema } from './permisos.schema';
import { ROLES_ASIGNABLES } from './usuario.types';

export const editarAsignacionSchema = z
    .object({
        rol: z.enum(ROLES_ASIGNABLES, { error: 'Elige un rol' }),
        activo: z.boolean(),
        permisos: permisosSchema,
    })
    .refine(permisosCumplenRol, { message: MENSAJE_SIN_ACCESO, path: ['permisos'] });

export type EditarAsignacionFormValues = z.infer<typeof editarAsignacionSchema>;