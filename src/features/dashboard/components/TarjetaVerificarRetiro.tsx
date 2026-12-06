import type { FormEventHandler } from 'react';
import { CodigoSeisDigitos } from '../../retiro/components/CodigoSeisDigitos';
import type { ReservaHoy } from '../types/dashboard.types';

interface Props {
    reserva: ReservaHoy | null;
    codigo: string;
    focoToken: number;
    error: string | null;
    confirmando: boolean;
    onCambiarCodigo: (codigo: string) => void;
    onSubmit: FormEventHandler<HTMLFormElement>;
}

export function TarjetaVerificarRetiro({
    reserva,
    codigo,
    focoToken,
    error,
    confirmando,
    onCambiarCodigo,
    onSubmit,
}: Props) {
    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
            <div>
                <h2 className="text-base font-semibold text-neutro-900">Verificar retiro</h2>
                {reserva ? (
                    <p className="mt-1 w-fit rounded-chip bg-acento-claro px-2.5 py-1 text-xs font-semibold text-acento">
                        Vehículo: {reserva.placa ?? 'Sin placa'} · {reserva.tipo}
                    </p>
                ) : (
                    <p className="mt-1 text-sm text-neutro-600">
                        Selecciona un vehículo dentro del parqueadero.
                    </p>
                )}
            </div>
            <p className="text-sm text-neutro-600">Pide al conductor su código de 6 dígitos.</p>
            <CodigoSeisDigitos
                valor={codigo}
                onChange={onCambiarCodigo}
                deshabilitado={!reserva || confirmando}
                conError={Boolean(error)}
                focoToken={focoToken}
            />
            {error && <p role="alert" className="text-sm font-medium text-estado-lleno-texto">{error}</p>}
            <button
                type="submit"
                disabled={!reserva?.estanciaId || codigo.length !== 6 || confirmando}
                className="w-full rounded-[10px] bg-marca-primario p-3.5 text-[15px] font-semibold text-neutro-0 transition-colors hover:bg-marca-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-primario motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50"
            >
                {confirmando ? 'Confirmando…' : 'Confirmar salida'}
            </button>
        </form>
    );
}
