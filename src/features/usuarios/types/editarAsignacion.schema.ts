import { z } from 'zod';
import { ROLES_ASIGNABLES } from './usuario.types';

export const editarAsignacionSchema = z.object({
    rol: z.enum(ROLES_ASIGNABLES, { error: 'Elige un rol' }),
    activo: z.boolean(),
});

export type EditarAsignacionFormValues = z.infer<typeof editarAsignacionSchema>;