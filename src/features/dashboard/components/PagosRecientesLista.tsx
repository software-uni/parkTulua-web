import { cn } from '../../../core/lib/cn';
import { formatearFechaHora, formatearPesos } from '../../../core/lib/formatear';
import { ETIQUETA_ESTADO_PAGO, type EstadoPago, type PagoReciente } from '../types/dashboard.types';

const ESTILO_ESTADO: Record<EstadoPago, string> = {
    aprobado: 'bg-estado-disponible-bg text-estado-disponible-texto',
    pendiente: 'bg-estado-poca-bg text-estado-poca-texto',
    rechazado: 'bg-estado-lleno-bg text-estado-lleno-texto',
};

export function PagosRecientesLista({ pagos }: { pagos: PagoReciente[] }) {
    return (
        <ul className="flex flex-col">
            {pagos.map((pago) => (
                <li
                    key={pago.id}
                    className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-neutro-300/70 py-3 first:border-t-0"
                >
                    <span className="w-24 text-sm font-semibold text-neutro-900">{pago.placa ?? '—'}</span>
                    <span className="min-w-0 flex-1 truncate text-[13px] text-neutro-600">
            {pago.referencia} · {formatearFechaHora(pago.fecha)}
          </span>
                    <span
                        className={cn(
                            'rounded-chip px-2.5 py-1 text-xs font-semibold',
                            ESTILO_ESTADO[pago.estado],
                        )}
                    >
            {ETIQUETA_ESTADO_PAGO[pago.estado]}
          </span>
                    <span className="w-28 text-right text-sm font-bold text-neutro-900">
            {formatearPesos(pago.monto)}
          </span>
                </li>
            ))}
        </ul>
    );
}