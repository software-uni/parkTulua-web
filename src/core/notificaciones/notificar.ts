import { toast } from 'sonner';

/** Éxito se cierra solo; el resto se queda hasta que la persona lo cierre o reintente. */
const DURACION_EXITO_MS = 4000;
const DURACION_INFORMACION_MS = 6000;

interface Opciones {
    /** Con el mismo id, un aviso nuevo reemplaza al anterior en vez de apilarse (evita 5 errores iguales). */
    id?: string;
    /** Texto de apoyo debajo del mensaje principal. */
    descripcion?: string;
    /** Botón de acción, p. ej. «Reintentar». */
    accion?: { etiqueta: string; alHacerClic: () => void };
}

function opcionesDeSonner(opciones: Opciones | undefined, duration: number) {
    return {
        id: opciones?.id,
        description: opciones?.descripcion,
        duration,
        action: opciones?.accion
            ? { label: opciones.accion.etiqueta, onClick: opciones.accion.alHacerClic }
            : undefined,
    };
}

export const notificar = {
    /** La acción se completó: «Los cambios se guardaron correctamente.» */
    exito: (mensaje: string, opciones?: Opciones) =>
        toast.success(mensaje, opcionesDeSonner(opciones, DURACION_EXITO_MS)),

    /** Algo falló y la persona puede actuar. No se cierra solo. */
    error: (mensaje: string, opciones?: Opciones) =>
        toast.error(mensaje, opcionesDeSonner(opciones, Infinity)),

    /** Requiere atención o se perderán datos. No se cierra solo. */
    advertencia: (mensaje: string, opciones?: Opciones) =>
        toast.warning(mensaje, opcionesDeSonner(opciones, Infinity)),

    /** Contexto sin urgencia. */
    informacion: (mensaje: string, opciones?: Opciones) =>
        toast.info(mensaje, opcionesDeSonner(opciones, DURACION_INFORMACION_MS)),

    /** Cierra un aviso concreto (por su id) o todos. */
    cerrar: (id?: string | number) => toast.dismiss(id),
};