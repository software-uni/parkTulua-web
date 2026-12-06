import type { ReservasActivas } from '../types/dashboard.types';

export function TarjetaReservasActivas({ reservas }: { reservas: ReservasActivas }) {
    const total = reservas.porLlegar + reservas.dentro;

    return (
        <div className="flex h-full flex-col gap-2">
            <p className="text-sm text-neutro-600">Reservas activas</p>
            <p className="text-4xl font-bold leading-none text-neutro-900">{total}</p>
            <div
                role="img"
                aria-label={`${reservas.porLlegar} por llegar y ${reservas.dentro} dentro`}
                className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-marca-claro"
            >
                {total > 0 && (
                    <>
                        {reservas.porLlegar > 0 && (
                            <div
                                className="h-full bg-estado-poca"
                                style={{ flexGrow: reservas.porLlegar, flexBasis: 0 }}
                            />
                        )}
                        {reservas.dentro > 0 && (
                            <div
                                className="h-full bg-marca-primario"
                                style={{ flexGrow: reservas.dentro, flexBasis: 0 }}
                            />
                        )}
                    </>
                )}
            </div>
            <div className="flex items-center gap-4 text-[13px] font-medium text-neutro-600">
                <span className="inline-flex items-center gap-1.5">
                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-estado-poca" />
                    {reservas.porLlegar} por llegar
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-marca-primario" />
                    {reservas.dentro} dentro
                </span>
            </div>
        </div>
    );
}