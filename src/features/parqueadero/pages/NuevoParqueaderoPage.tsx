import { useNavigate } from 'react-router';
import { MENSAJES, describirError, notificar } from '../../../core/notificaciones';
import { ParqueaderoForm } from '../components/ParqueaderoForm';
import { useCrearParqueadero } from '../hooks/useCrearParqueadero';
import type { ResultadoEnvio } from '../types/formularioParqueadero.types';
import {
    NuevoParqueaderoError,
    type NuevoParqueaderoInput,
} from '../types/nuevoParqueadero.types';
import type { PerfilParqueaderoFormValues } from '../types/perfilParqueadero.schema';

/** Centro de Tuluá: punto de partida del mapa hasta que la persona elija la ubicación real. */
const VALORES_NUEVO_PARQUEADERO: PerfilParqueaderoFormValues = {
    nombre: '',
    direccion: '',
    latitud: 4.0847,
    longitud: -76.1954,
    tipos: [
        { codigo: 'automovil', admite: false, capacidad: 0, cuposReservables: 0, tarifaHora: null },
        { codigo: 'motocicleta', admite: false, capacidad: 0, cuposReservables: 0, tarifaHora: null },
        { codigo: 'bicicleta', admite: false, capacidad: 0, cuposReservables: 0, tarifaHora: null },
    ],
};

/** Solo viajan los tipos que el parqueadero admite; cupos reservables y tarifa se configuran después. */
function aInputNuevo(valores: PerfilParqueaderoFormValues): NuevoParqueaderoInput {
    return {
        nombre: valores.nombre,
        direccion: valores.direccion,
        latitud: valores.latitud,
        longitud: valores.longitud,
        tipos: valores.tipos
            .filter((tipo) => tipo.admite)
            .map((tipo) => ({
                tipo: tipo.codigo,
                capacidad: tipo.capacidad,
                cuposReservables: 0,
                tarifaHora: null,
            })),
    };
}

/** Texto claro para un error de toda la operación (sin permiso, límite, sin conexión, servidor…). */
function mensajeDeError(error: unknown): string {
    if (error instanceof NuevoParqueaderoError) {
        return error.code === 'desconocido' ? describirError(error.cause, error.message) : error.message;
    }
    return describirError(error, MENSAJES.errorAlGuardar);
}

export function NuevoParqueaderoPage() {
    const navigate = useNavigate();
    const crear = useCrearParqueadero();

    async function enviar(valores: PerfilParqueaderoFormValues): Promise<ResultadoEnvio> {
        try {
            await crear.mutateAsync(aInputNuevo(valores));
        } catch (error) {
            if (error instanceof NuevoParqueaderoError && error.campo) {
                return { ok: false, campo: error.campo, mensaje: error.message };
            }
            notificar.error(mensajeDeError(error), { id: 'registrar-parqueadero' });
            return { ok: false };
        }

        // TODO(UNI-104): aquí se elige el parqueadero nuevo como activo (ver sección 7.8).
        notificar.exito('Registramos tu parqueadero.');
        navigate('/perfil');
        return { ok: true };
    }

    return (
        <ParqueaderoForm
            modo="crear"
            valoresIniciales={VALORES_NUEVO_PARQUEADERO}
            onSubmit={enviar}
            onCancelar={() => navigate('/perfil')}
        />
    );
}