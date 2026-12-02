/**
 * Textos de las notificaciones del administrador, en un solo lugar.
 * Cada mensaje se usa solo en la situación que le corresponde (ver la propuesta de estados).
 */
export const MENSAJES = {
    // Conexión y servidor
    sinConexion: 'No tienes conexión a internet. Comprueba tu conexión e inténtalo nuevamente.',
    reconectando: 'Reconectando…',
    conexionRestablecida: 'Conexión restablecida. Ya puedes continuar.',
    servidorNoDisponible: 'No pudimos conectar con el servidor. Inténtalo de nuevo en unos momentos.',
    tiempoAgotado: 'La solicitud tardó demasiado. Inténtalo nuevamente.',
    // Operaciones
    guardado: 'Los cambios se guardaron correctamente.',
    errorAlGuardar: 'No fue posible guardar los cambios. Verifica la información e inténtalo nuevamente.',
    errorAlCargar: 'No pudimos cargar la información. Intenta nuevamente.',
    sinPermiso: 'No tienes permiso para realizar esta acción.',
    // Formularios
    camposObligatorios: 'Completa los campos obligatorios para continuar.',
    // Sesión
    sesionExpirada: 'Tu sesión ha expirado. Inicia sesión nuevamente para continuar.',
} as const;