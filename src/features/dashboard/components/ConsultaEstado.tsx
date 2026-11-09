import type { ReactNode } from 'react';
import { mensajeDeError } from '../../../core/lib/mensajeDeError';
import { EstadoSeccion } from './EstadoSeccion';

interface Consulta<T> {
    data: T | undefined;
    isPending: boolean;
    isError: boolean;
    error: unknown;
    refetch: () => unknown;
}

interface Props<T> {
    consulta: Consulta<T>;
    /** Título cuando la consulta falla, p. ej. «No pudimos cargar las reservas». */
    tituloError: string;
    vacio?: { cuando: (datos: T) => boolean; titulo: string; descripcion?: string };
    children: (datos: T) => ReactNode;
}

/** Decide qué mostrar en una tarjeta: cargando, error con reintento, vacío o los datos. */
export function ConsultaEstado<T>({ consulta, tituloError, vacio, children }: Props<T>) {
    if (consulta.isPending) return <EstadoSeccion tipo="cargando" titulo="Cargando…" />;
    if (consulta.isError || consulta.data === undefined) {
        return (
            <EstadoSeccion
                tipo="error"
                titulo={tituloError}
                descripcion={mensajeDeError(consulta.error, 'Intenta nuevamente.')}
                onReintentar={() => void consulta.refetch()}
            />
        );
    }
    if (vacio?.cuando(consulta.data)) {
        return <EstadoSeccion tipo="vacio" titulo={vacio.titulo} descripcion={vacio.descripcion} />;
    }
    return <>{children(consulta.data)}</>;
}