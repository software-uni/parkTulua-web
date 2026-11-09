import type { ReservasActivas } from '../types/dashboard.types';

export function TarjetaReservasActivas({ reservas }: { reservas: ReservasActivas }) {
    const total = reservas.porLlegar + reservas.dentro;
    const pctPorLlegar = total === 0 ? 0 : (reservas.porLlegar / total) * 100;

    return (
        <div className="flex flex-col gap-3">
            <p className="text-[13px] text-neutro-600">Reservas activas</p>
            <p className="text-[32px] font-bold leading-none text-neutro-900">{total}</p>
            <div
                role="img"
                aria-label={`${reservas.porLlegar} por llegar y ${reservas.dentro} dentro`}
                className="flex h-2 overflow-hidden rounded-chip bg-neutro-100"
            >
                <div className="bg-estado-poca" style={{ width: `${pctPorLlegar}%` }} />
                <div className="flex-1 bg-marca-primario" style={{ width: `${100 - pctPorLlegar}%` }} />
            </div>
            <div className="flex gap-4 text-xs text-neutro-600">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2 rounded-chip bg-estado-poca" />
            {reservas.porLlegar} por llegar
        </span>
                <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2 rounded-chip bg-marca-primario" />
                    {reservas.dentro} dentro
        </span>
            </div>
        </div>
    );
}