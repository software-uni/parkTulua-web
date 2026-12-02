import { Search } from 'lucide-react';
import {
    ETIQUETA_ESTADO_PAGO,
    ETIQUETA_FILTRO_FECHA,
    type FiltroEstadoPago,
    type FiltroFecha,
    type FiltrosPagos,
} from '../types/pago.types';
import type { OpcionMetodoPago } from '../lib/metodoPago';

interface Props {
    filtros: FiltrosPagos;
    metodos: ReadonlyArray<OpcionMetodoPago>;
    onChange: (filtros: FiltrosPagos) => void;
}

const CLASE_SELECT =
    'rounded-[12px] border border-neutro-300 bg-neutro-0 px-4 py-2.5 text-sm font-medium text-neutro-900 focus-visible:outline-2 focus-visible:outline-marca-primario';

export function BarraFiltrosPagos({ filtros, metodos, onChange }: Props) {
    return (
        <div className="flex flex-wrap items-center gap-3">
            <label className="relative min-w-[240px] flex-1">
                <span className="sr-only">Buscar por placa, cliente o método de pago</span>
                <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-neutro-600" />
                <input
                    type="search"
                    value={filtros.texto}
                    onChange={(e) => onChange({ ...filtros, texto: e.target.value })}
                    placeholder="Buscar por placa, cliente o método de pago"
                    className="w-full rounded-[12px] border border-neutro-300 bg-neutro-0 py-2.5 pl-10 pr-4 text-sm text-neutro-900 placeholder:text-neutro-600/70 focus-visible:outline-2 focus-visible:outline-marca-primario"
                />
            </label>
            <label className="flex items-center gap-2 text-sm text-neutro-600">
                Fecha
                <select
                    value={filtros.fecha}
                    onChange={(e) => onChange({ ...filtros, fecha: e.target.value as FiltroFecha })}
                    className={CLASE_SELECT}
                >
                    {(Object.keys(ETIQUETA_FILTRO_FECHA) as FiltroFecha[]).map((fecha) => (
                        <option key={fecha} value={fecha}>{ETIQUETA_FILTRO_FECHA[fecha]}</option>
                    ))}
                </select>
            </label>
            <label className="flex items-center gap-2 text-sm text-neutro-600">
                Estado
                <select
                    value={filtros.estado}
                    onChange={(e) => onChange({ ...filtros, estado: e.target.value as FiltroEstadoPago })}
                    className={CLASE_SELECT}
                >
                    <option value="todos">Todos</option>
                    {(Object.keys(ETIQUETA_ESTADO_PAGO) as Array<keyof typeof ETIQUETA_ESTADO_PAGO>).map((estado) => (
                        <option key={estado} value={estado}>{ETIQUETA_ESTADO_PAGO[estado]}</option>
                    ))}
                </select>
            </label>
            <label className="flex items-center gap-2 text-sm text-neutro-600">
                Método
                <select
                    value={filtros.metodo}
                    onChange={(e) => onChange({ ...filtros, metodo: e.target.value })}
                    className={CLASE_SELECT}
                >
                    <option value="todos">Todos</option>
                    {metodos.map(({ valor, etiqueta }) => (
                        <option key={valor} value={valor}>{etiqueta}</option>
                    ))}
                </select>
            </label>
        </div>
    );
}