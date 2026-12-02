import { MENSAJES } from './mensajes';

interface ErrorConCodigo {
    code?: unknown;
    status?: unknown;
    message?: unknown;
}

function comoErrorConCodigo(error: unknown): ErrorConCodigo {
    return typeof error === 'object' && error !== null ? (error as ErrorConCodigo) : {};
}

/**
 * Convierte cualquier error en un texto claro para la persona, sin palabras técnicas.
 * `mensajePorDefecto` es lo que se muestra cuando no se reconoce el error (p. ej. «No fue posible guardar…»).
 */
export function describirError(error: unknown, mensajePorDefecto: string): string {
    // Sin internet: el navegador lo sabe antes de que falle la petición.
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return MENSAJES.sinConexion;

    const { code, status, message } = comoErrorConCodigo(error);
    const texto = typeof message === 'string' ? message.toLowerCase() : '';

    // Falló el envío de la petición (Supabase o el servidor no respondió).
    if (texto.includes('failed to fetch') || texto.includes('networkerror') || texto.includes('load failed')) {
        return MENSAJES.servidorNoDisponible;
    }
    if (texto.includes('timeout') || texto.includes('timed out') || status === 408) return MENSAJES.tiempoAgotado;
    if (code === '42501' || status === 401 || status === 403) return MENSAJES.sinPermiso;
    if (typeof status === 'number' && status >= 500) return MENSAJES.servidorNoDisponible;

    return mensajePorDefecto;
}