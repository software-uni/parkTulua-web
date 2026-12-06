import type { Ocupacion } from '../types/dashboard.types';

const RADIO = 49;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

export function TarjetaOcupacion(props: { ocupacion: Ocupacion; horaPico?: string | null }) {
    const { ocupacion } = props;
    const { porcentaje, libres, capacidad, porTipo } = ocupacion;

    if (capacidad === 0) {
        return (
            <p className="py-4 text-center text-sm text-neutro-600">
                Este parqueadero todavía no tiene tipos de vehículo con capacidad.
            </p>
        );
    }

    return (
        <div className="flex h-full items-center gap-6">
            <div className="relative h-[116px] w-[116px] shrink-0">
                <svg
                    viewBox="0 0 120 120"
                    role="img"
                    aria-label={`Ocupación: ${porcentaje} %`}
                    className="size-full -rotate-90"
                >
                    <circle
                        cx="60"
                        cy="60"
                        r={RADIO}
                        fill="none"
                        stroke="var(--color-marca-claro)"
                        strokeWidth="12"
                    />
                    <circle
                        cx="60"
                        cy="60"
                        r={RADIO}
                        fill="none"
                        stroke="var(--color-marca-primario)"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={`${(CIRCUNFERENCIA * porcentaje) / 100} ${CIRCUNFERENCIA}`}
                    />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-[26px] font-bold text-neutro-900">
                    {porcentaje} %
                </span>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <p className="text-sm text-neutro-600">Ocupación</p>
                <p className="text-base font-semibold text-neutro-900">
                    {100 - porcentaje} % disponible · {libres} {libres === 1 ? 'cupo' : 'cupos'}
                </p>
                <ul className="text-[13px] text-neutro-600">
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