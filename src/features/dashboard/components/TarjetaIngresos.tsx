import { formatearPesos } from '../../../core/lib/formatear';
import type { Ingresos } from '../types/dashboard.types';

export function TarjetaIngresos({ ingresos }: { ingresos: Ingresos }) {
    const variacion =
        ingresos.ayer > 0 ? Math.round(((ingresos.hoy - ingresos.ayer) / ingresos.ayer) * 100) : null;

    return (
        <div className="flex flex-col gap-3">
            <p className="text-[13px] text-neutro-600">Ingresos hoy</p>
            <div className="flex flex-wrap items-baseline gap-2">
                <p className="text-[32px] font-bold leading-none text-neutro-900">
                    {formatearPesos(ingresos.hoy)}
                </p>
                {variacion !== null && (
                    <span
                        className={
                            variacion >= 0
                                ? 'text-xs font-semibold text-estado-disponible-texto'
                                : 'text-xs font-semibold text-estado-lleno-texto'
                        }
                    >
            {variacion >= 0 ? '+' : ''}
                        {variacion} % vs. ayer
          </span>
                )}
            </div>
            <p className="text-xs text-neutro-600">Suma de los pagos aprobados de hoy.</p>
        </div>
    );
}