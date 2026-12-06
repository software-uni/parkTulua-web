export interface CapacidadTipo {
    tipoId: string;
    nombre: string;
    capacidad: number;
}

export interface OcupacionTipo extends CapacidadTipo {
    ocupados: number;
    libres: number;
}

export interface Ocupacion {
    capacidad: number;
    ocupados: number;
    libres: number;
    /** 0 a 100, redondeado. */
    porcentaje: number;
    porTipo: OcupacionTipo[];
}

export interface ReservasActivas {
    /** Reservas pendientes o confirmadas que todavía no ingresan. */
    porLlegar: number;
    /** Vehículos con una estancia en curso. */
    dentro: number;
}

export interface ResumenOcupacion {
    ocupacion: Ocupacion;
    reservas: ReservasActivas;
}

export interface Ingresos {
    hoy: number;
    ayer: number;
    serieIngresosHoy: number[];
}

export type NivelEstadoParqueadero = 'operativo' | 'pocos-cupos' | 'lleno';

export type EstadoReservaHoy = 'por-llegar' | 'dentro' | 'finalizada' | 'cancelada' | 'vencida';

export interface ReservaHoy {
    id: string;
    estanciaId: string | null;
    /** ISO de creación de la reserva. */
    hora: string;
    placa: string | null;
    tipo: string;
    estado: EstadoReservaHoy;
}

export type EstadoPago = 'pendiente' | 'aprobado' | 'rechazado';

export interface PagoReciente {
    id: string;
    placa: string | null;
    referencia: string;
    fecha: string;
    estado: EstadoPago;
    monto: number;
    proveedor: string;
    medioMarca: string | null;
    medioUltimos4: string | null;
}

export const ETIQUETA_ESTADO_RESERVA: Record<EstadoReservaHoy, string> = {
    'por-llegar': 'Por llegar',
    dentro: 'Dentro',
    finalizada: 'Finalizada',
    cancelada: 'Cancelada',
    vencida: 'Vencida',
};

export const ETIQUETA_ESTADO_PAGO: Record<EstadoPago, string> = {
    pendiente: 'Pendiente',
    aprobado: 'Pagado',
    rechazado: 'Rechazado',
};

export const ETIQUETA_NIVEL_PARQUEADERO: Record<NivelEstadoParqueadero, string> = {
    operativo: 'Operativo',
    'pocos-cupos': 'Pocos cupos',
    lleno: 'Lleno',
};