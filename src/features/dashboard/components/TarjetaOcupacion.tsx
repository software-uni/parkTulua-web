import type { Ocupacion } from '../types/dashboard.types';

const RADIO = 46;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

export function TarjetaOcupacion({ ocupacion }: { ocupacion: Ocupacion }) {
    const { porcentaje, libres, capacidad, porTipo } = ocupacion;

    if (capacidad === 0) {
        return (
            <p className="py-4 text-center text-sm text-neutro-600">
                Este parqueadero todavía no tiene tipos de vehículo con capacidad.
            </p>
        );
    }

    return (
        <div className="flex items-center gap-5">
            <div className="relative size-[112px] shrink-0">
                <svg
                    viewBox="0 0 120 120"
                    role="img"
                    aria-label={`Ocupación: ${porcentaje} %`}
                    className="size-full -rotate-90"
                >
                    <circle cx="60" cy="60" r={RADIO} fill="none" strokeWidth="12" className="stroke-marca-claro" />
                    <circle
                        cx="60"
                        cy="60"
                        r={RADIO}
                        fill="none"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={`${(CIRCUNFERENCIA * porcentaje) / 100} ${CIRCUNFERENCIA}`}
                        className="stroke-marca-primario"
                    />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-neutro-900">
          {porcentaje} %
        </span>
            </div>
            <div className="min-w-0 flex-1">
                <p className="text-[13px] text-neutro-600">Ocupación</p>
                <p className="text-[15px] font-semibold text-neutro-900">
                    {100 - porcentaje} % disponible · {libres} {libres === 1 ? 'cupo' : 'cupos'}
                </p>
                <ul className="mt-2 flex flex-col gap-0.5 text-xs text-neutro-600">
                    {porTipo.map((tipo) => (
                        <li key={tipo.tipoId}>
                            {tipo.nombre}: {tipo.ocupados}/{tipo.capacidad}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}