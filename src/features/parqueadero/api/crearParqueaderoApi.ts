import { supabase } from '../../../core/supabase/supabaseClient.ts';
import {
    NuevoParqueaderoError,
    type CampoNuevoParqueadero,
    type NuevoParqueaderoInput,
} from '../types/nuevoParqueadero.types.ts';

interface ErrorPostgres {
    code?: string;
    message: string;
}

const VALIDACIONES: Record<string, { campo: CampoNuevoParqueadero; texto: string }> = {
    nombre_obligatorio: { campo: 'nombre', texto: 'Ingresa el nombre del parqueadero' },
    direccion_obligatoria: { campo: 'direccion', texto: 'Ingresa la dirección' },
    latitud_invalida: { campo: 'ubicacion', texto: 'Elige una ubicación válida en el mapa' },
    longitud_invalida: { campo: 'ubicacion', texto: 'Elige una ubicación válida en el mapa' },
    tipos_invalidos: { campo: 'tipos', texto: 'Revisa los tipos de vehículo' },
    tipo_desconocido: { campo: 'tipos', texto: 'Hay un tipo de vehículo que no existe' },
    tipo_repetido: { campo: 'tipos', texto: 'Un tipo de vehículo está repetido' },
    capacidad_invalida: { campo: 'tipos', texto: 'La capacidad debe ser un número entero mayor o igual a 0' },
    cupos_invalidos: { campo: 'tipos', texto: 'Los cupos reservables no pueden superar el 50 % de la capacidad' },
    tarifa_invalida: { campo: 'tipos', texto: 'La tarifa no puede ser negativa' },
};

export function traducirErrorCrearParqueadero(error: ErrorPostgres): NuevoParqueaderoError {
    if (error.code === '42501') {
        return new NuevoParqueaderoError('sin_permiso', 'Solo un propietario puede registrar otro parqueadero.', { cause: error });
    }
    if (error.code === 'P0001' && error.message.includes('limite_parqueaderos')) {
        return new NuevoParqueaderoError('limite_parqueaderos', 'Llegaste al máximo de parqueaderos que puedes registrar.', { cause: error });
    }
    if (error.code === '22023') {
        const validacion = VALIDACIONES[error.message];
        if (validacion) {
            return new NuevoParqueaderoError('datos_invalidos', validacion.texto, { campo: validacion.campo, cause: error });
        }
        return new NuevoParqueaderoError('datos_invalidos', 'Revisa los datos ingresados.', { cause: error });
    }
    return new NuevoParqueaderoError('desconocido', 'No fue posible registrar el parqueadero. Inténtalo nuevamente.', { cause: error });
}

export async function crearParqueadero(input: NuevoParqueaderoInput): Promise<string> {
    const { data, error } = await supabase.rpc('crear_parqueadero', {
        p_nombre: input.nombre.trim(),
        p_direccion: input.direccion.trim(),
        p_latitud: input.latitud,
        p_longitud: input.longitud,
        p_tipos: input.tipos.map((tipo) => ({
            tipo: tipo.tipo,
            capacidad: tipo.capacidad,
            cupos_reservables: tipo.cuposReservables,
            tarifa_hora: tipo.tarifaHora,
        })),
    });

    if (error) throw traducirErrorCrearParqueadero(error);
    if (!data) {
        throw new NuevoParqueaderoError('desconocido', 'No fue posible registrar el parqueadero. Inténtalo nuevamente.');
    }
    return data as string;
}