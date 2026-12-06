import { cn } from '../../../core/lib/cn';
import { formatearHora } from '../../../core/lib/formatear';
import type { EstanciaPorRetirar } from '../types/retiro.types';

interface Props {
  estancias: EstanciaPorRetirar[];
  seleccionadaId: string | null;
  onSeleccionar: (id: string) => void;
}

export function PorRetirarTabla({ estancias, seleccionadaId, onSeleccionar }: Props) {
  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="text-[13px] text-neutro-600">
          <th scope="col" className="w-[260px] px-3 py-2 font-medium">Vehículo</th>
          <th scope="col" className="w-[160px] px-3 py-2 font-medium">Entró</th>
          <th scope="col" className="px-3 py-2"><span className="sr-only">Acciones</span></th>
        </tr>
      </thead>
      <tbody>
        {estancias.map((estancia) => {
          const activa = estancia.id === seleccionadaId;
          return (
            <tr
              key={estancia.id}
              className={cn('h-14', activa ? 'bg-marca-claro' : 'border-b border-borde-suave')}
            >
              <td className="rounded-l-[10px] px-3 py-2.5">
                <p className="text-[15px] font-semibold text-neutro-900">{estancia.placa ?? 'Sin placa'}</p>
                <p className="text-xs text-neutro-600">{estancia.tipoVehiculo}</p>
              </td>
              <td className="px-3 text-sm text-neutro-900">{formatearHora(estancia.horaEntrada)}</td>
              <td className="rounded-r-[10px] px-3 text-right">
                <button
                  type="button"
                  onClick={() => onSeleccionar(estancia.id)}
                  aria-pressed={activa}
                  className={cn(
                    'rounded-btn px-4 py-2 text-sm font-semibold',
                    activa
                      ? 'bg-marca-primario text-neutro-0'
                      : 'bg-marca-claro text-marca-primario hover:bg-marca-claro/70',
                  )}
                >
                  {activa ? 'Verificando' : 'Verificar retiro'}
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}