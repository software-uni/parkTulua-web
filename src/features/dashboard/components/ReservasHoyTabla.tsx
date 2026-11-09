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

export function ReservasHoyTabla({ reservas }: { reservas: ReservaHoy[] }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] border-collapse text-left">
                <thead>
                <tr className="text-[13px] text-neutro-600">
                    <th scope="col" className="w-28 py-2 font-medium">Hora</th>
                    <th scope="col" className="py-2 font-medium">Vehículo</th>
                    <th scope="col" className="w-36 py-2 font-medium">Estado</th>
                </tr>
                </thead>
                <tbody>
                {reservas.map((reserva) => (
                    <tr key={reserva.id} className="border-t border-neutro-300/70">
                        <td className="py-3 text-sm text-neutro-900">{formatearHora(reserva.hora)}</td>
                        <td className="py-3">
                            <p className="text-sm font-semibold text-neutro-900">{reserva.placa ?? 'Sin placa'}</p>
                            <p className="text-xs text-neutro-600">{reserva.tipo}</p>
                        </td>
                        <td className="py-3">
                <span
                    className={cn(
                        'inline-flex items-center gap-1.5 rounded-chip px-2.5 py-1 text-xs font-semibold',
                        ESTILO_ESTADO[reserva.estado],
                    )}
                >
                  <span aria-hidden="true" className="size-1.5 rounded-chip bg-current opacity-70" />
                    {ETIQUETA_ESTADO_RESERVA[reserva.estado]}
                </span>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}