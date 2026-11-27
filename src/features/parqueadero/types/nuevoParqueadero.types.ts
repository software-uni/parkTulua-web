export interface NuevoTipoParqueadero {
    tipo: string;
    capacidad: number;
    cuposReservables: number;
    tarifaHora: number | null;
}

export interface NuevoParqueaderoInput {
    nombre: string;
    direccion: string;
    latitud: number;
    longitud: number;
    tipos: NuevoTipoParqueadero[];
}

export type CampoNuevoParqueadero = 'nombre' | 'direccion' | 'ubicacion' | 'tipos';

export type NuevoParqueaderoErrorCode =
    | 'sin_permiso'
    | 'limite_parqueaderos'
    | 'datos_invalidos'
    | 'desconocido';

export class NuevoParqueaderoError extends Error {
    readonly code: NuevoParqueaderoErrorCode;
    readonly campo: CampoNuevoParqueadero | null;

    constructor(
        code: NuevoParqueaderoErrorCode,
        message: string,
        options?: { campo?: CampoNuevoParqueadero; cause?: unknown },
    ) {
        super(message, { cause: options?.cause });
        this.name = 'NuevoParqueaderoError';
        this.code = code;
        this.campo = options?.campo ?? null;
    }
}