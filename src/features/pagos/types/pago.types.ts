export type EstadoPago = 'pendiente' | 'aprobado' | 'rechazado';
export type FiltroEstadoPago = 'todos' | EstadoPago;
export type FiltroFecha = 'hoy' | 'ultimos-7-dias' | 'todas';

/** Un pago listo para mostrar como ticket o comprobante. */
export interface PagoTicket {
    id: string;
    /** Referencia de la operación (la entrega Stripe), p. ej. «PT-000412». */
    referencia: string;
    estado: EstadoPago;
    monto: number;
    /** ISO de cuando se registró el pago. */
    fecha: string;
    placa: string | null;
    tipoVehiculo: string;
    /** Solo existe si la operación tiene cuenta asociada; si no, es null y no se muestra. */
    cliente: string | null;
    entrada: string | null;
    salida: string | null;
    /** null mientras la estancia sigue en curso o si el pago es de una reserva sin estancia. */
    duracionMin: number | null;
    tarifaHora: number | null;
}

export interface IndicadoresDelDia {
    ingresos: number;
    pagosRealizados: number;
    pagosPendientes: number;
    /** Ingresos entre pagos realizados; null si todavía no hay pagos realizados. */
    promedioPorEstadia: number | null;
}

export interface FiltrosPagos {
    texto: string;
    estado: FiltroEstadoPago;
    fecha: FiltroFecha;
}

export const FILTROS_INICIALES: FiltrosPagos = { texto: '', estado: 'todos', fecha: 'hoy' };

export const ETIQUETA_ESTADO_PAGO: Record<EstadoPago, string> = {
    aprobado: 'Pagado',
    pendiente: 'Pendiente',
    rechazado: 'Rechazado',
};

export const ETIQUETA_FILTRO_FECHA: Record<FiltroFecha, string> = {
    hoy: 'Hoy',
    'ultimos-7-dias': 'Últimos 7 días',
    todas: 'Todas',
};