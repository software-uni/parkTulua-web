import { Link } from 'react-router';
import { cn } from '../../../core/lib/cn';
import { formatearHora } from '../../../core/lib/formatear';
import {
    ETIQUETA_ESTADO_RESERVA,
    type EstadoReservaHoy,
    type ReservaHoy,
} from '../types/dashboard.types';

const ESTILO_ESTADO: Record<EstadoReservaHoy, string> = {
    'por-llegar': 'bg-estado-poca-bg text-estado-poca-texto',
    dentro: 'bg-marca-claro text-marca-oscuro',
    finalizada: 'bg-neutro-100 text-neutro-600',
    cancelada: 'bg-neutro-100 text-neutro-600',
    vencida: 'bg-neutro-100 text-neutro-600',
};

interface Props {
    reservas: ReservaHoy[];
    reservaSeleccionadaId: string | null;
    onSeleccionarRetiro: (reserva: ReservaHoy) => void;
}

export function ReservasHoyTabla({
    reservas,
    reservaSeleccionadaId,
    onSeleccionarRetiro,
}: Props) {
    return (
        <div className="overflow-x-auto sm:overflow-x-visible">
            <table className="w-full table-fixed border-collapse text-left">
                <thead>
                    <tr className="text-[13px] font-medium text-neutro-600">
                        <th scope="col" className="w-[22%] py-2">Hora</th>
                        <th scope="col" className="w-[30%] py-2">Vehículo</th>
                        <th scope="col" className="w-[22%] py-2">Estado</th>
                        <th scope="col" className="w-[26%] py-2 text-right">
                            <span className="sr-only">Acción</span>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {reservas.map((reserva) => (
                        <tr
                            key={reserva.id}
                            className={cn(
                                'h-[52px] border-b border-borde-suave transition-colors motion-reduce:transition-none',
                                reserva.id === reservaSeleccionadaId && 'bg-marca-claro/50',
                            )}
                        >
                            <td className="py-2 text-sm text-neutro-900">
                                {formatearHora(reserva.hora)}
                            </td>
                            <td className="py-2">
                                <p className="text-[15px] font-semibold text-neutro-900">
                                    {reserva.placa ?? 'Sin placa'}
                                </p>
                                <p className="text-xs text-neutro-600">{reserva.tipo}</p>
                            </td>
                            <td className="py-2">
                                <span
                                    className={cn(
                                        'inline-flex items-center gap-1.5 rounded-chip px-2.5 py-1 text-xs font-semibold',
                                        ESTILO_ESTADO[reserva.estado],
                                    )}
                                >
                                    <span
                                        aria-hidden="true"
                                        className="size-1.5 rounded-chip bg-current opacity-70"
                                    />
                                    {ETIQUETA_ESTADO_RESERVA[reserva.estado]}
                                </span>
                            </td>
                            <td className="py-2 text-right">
                                {reserva.estado === 'dentro' && (
                                    reserva.estanciaId ? (
                                        <button
                                            type="button"
                                            onClick={() => onSeleccionarRetiro(reserva)}
                                            aria-label={`Verificar retiro de ${reserva.placa ?? 'vehículo sin placa'}`}
                                            className={cn(
                                                'inline-block whitespace-nowrap rounded-btn bg-marca-claro px-4 py-[9px] text-sm font-semibold text-marca-primario focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-primario motion-reduce:transition-none',
                                            )}
                                        >
                                            Verificar retiro
                                        </button>
                                    ) : (
                                        <Link
                                            to="/verificar-retiro"
                                            aria-label={`Verificar retiro de ${reserva.placa ?? 'vehículo sin placa'}`}
                                            className={cn(
                                                'inline-block whitespace-nowrap rounded-btn bg-marca-claro px-4 py-[9px] text-sm font-semibold text-marca-primario focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-primario motion-reduce:transition-none',
                                            )}
                                        >
                                            Verificar retiro
                                        </Link>
                                    )
                                )}
                                {reserva.estado === 'por-llegar' && (
                                    <Link
                                        to="/reservas"
                                        aria-label={`Ver detalle de ${reserva.placa ?? 'vehículo sin placa'}`}
                                        className={cn(
                                            'inline-block whitespace-nowrap rounded-btn border border-neutro-300 bg-neutro-0 px-4 py-[9px] text-sm font-medium text-neutro-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-primario motion-reduce:transition-none',
                                        )}
                                    >
                                        Ver detalle
                                    </Link>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}