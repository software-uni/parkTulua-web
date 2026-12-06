import { formatearPesos } from '../../../core/lib/formatear';
import type { IndicadoresDelDia } from '../types/pago.types';

function Indicador({ etiqueta, valor }: { etiqueta: string; valor: string }) {
    return (
        <div className="flex flex-col gap-1 rounded-card border border-neutro-300 bg-neutro-0 p-5 shadow-card">
            <p className="text-[13px] text-neutro-600">{etiqueta}</p>
            <p className="text-2xl font-bold text-neutro-900">{valor}</p>
        </div>
    );
}

export function IndicadoresPagos({ indicadores }: { indicadores: IndicadoresDelDia }) {
    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Indicador etiqueta="Ingresos de hoy" valor={formatearPesos(indicadores.ingresos)} />
            <Indicador etiqueta="Pagos realizados" valor={String(indicadores.pagosRealizados)} />
            <Indicador etiqueta="Pagos pendientes" valor={String(indicadores.pagosPendientes)} />
            <Indicador
                etiqueta="Promedio por estadía"
                valor={indicadores.promedioPorEstadia === null ? '—' : formatearPesos(indicadores.promedioPorEstadia)}
            />
        </div>
    );
}