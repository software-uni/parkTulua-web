import { formatearPesos } from '../../../core/lib/formatear';
import type { Ingresos } from '../types/dashboard.types';

function Sparkline({ valores }: { valores: number[] }) {
    const ancho = 240;
    const alto = 40;
    const margen = 2;
    const puntosVisibles = valores.length === 1 ? [valores[0], valores[0]] : valores;
    const maximo = Math.max(...puntosVisibles, 0);
    const puntos = puntosVisibles.map((valor, indice) => {
        const x = margen + (indice * (ancho - margen * 2)) / Math.max(puntosVisibles.length - 1, 1);
        const y =
            maximo === 0
                ? alto - margen
                : alto - margen - (valor / maximo) * (alto - margen * 2);
        return `${x},${y}`;
    });
    const linea = puntos.map((punto, indice) => `${indice === 0 ? 'M' : 'L'} ${punto}`).join(' ');
    const area = `${linea} L ${ancho - margen},${alto - margen} L ${margen},${alto - margen} Z`;

    return (
        <svg
            viewBox={`0 0 ${ancho} ${alto}`}
            role="img"
            aria-label="Tendencia de ingresos de hoy"
            className="mt-2 h-11 w-full"
            preserveAspectRatio="none"
        >
            <defs>
                <linearGradient id="ingresos-area-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-acento)" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="var(--color-acento)" stopOpacity="0" />
                </linearGradient>
            </defs>
            <path d={area} fill="url(#ingresos-area-gradient)" />
            <path
                d={linea}
                fill="none"
                stroke="var(--color-acento)"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
            />
        </svg>
    );
}

export function TarjetaIngresos({ ingresos }: { ingresos: Ingresos }) {
    const variacion =
        ingresos.ayer > 0 ? Math.round(((ingresos.hoy - ingresos.ayer) / ingresos.ayer) * 100) : null;

    return (
        <div className="flex h-full flex-col gap-2">
            <p className="text-sm text-neutro-600">Ingresos hoy</p>
            <div className="flex flex-wrap items-baseline gap-3">
                <p className="text-[32px] font-bold leading-none text-neutro-900">
                    {formatearPesos(ingresos.hoy)}
                </p>
                <span className="text-[13px] font-semibold text-acento">
                    {variacion === null
                        ? 'Primeros ingresos hoy'
                        : `${variacion >= 0 ? '+' : ''}${variacion} % vs. ayer`}
                </span>
            </div>
            <Sparkline valores={ingresos.serieIngresosHoy} />
        </div>
    );
}