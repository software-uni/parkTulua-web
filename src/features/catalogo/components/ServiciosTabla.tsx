import { EstadoChip } from '../../usuarios/components/EstadoChip';
import { formatearDuracion, formatearPrecio } from '../lib/formatos';
import type { Servicio } from '../types/servicio.types';

export function ServiciosTabla({ servicios }: { servicios: Servicio[] }) {
  return (
    <div className="overflow-x-auto rounded-card border border-neutro-300 bg-neutro-0 px-6 py-2">
      <table className="w-full min-w-[640px] border-collapse text-left">
        <thead>
          <tr className="text-[13px] font-medium text-neutro-600">
            <th scope="col" className="py-2.5 font-medium">Servicio</th>
            <th scope="col" className="w-[180px] py-2.5 font-medium">Duración estimada</th>
            <th scope="col" className="w-[140px] py-2.5 font-medium">Precio</th>
            <th scope="col" className="w-[130px] py-2.5 font-medium">Estado</th>
          </tr>
        </thead>
        <tbody>
          {servicios.map((servicio) => (
            <tr key={servicio.id} className="border-b border-neutro-300/70 last:border-b-0">
              <td className="py-3.5 text-[15px] font-semibold text-neutro-900">{servicio.nombre}</td>
              <td className="py-3.5 text-[15px] text-neutro-600">
                {formatearDuracion(servicio.duracionMin)}
              </td>
              <td className="py-3.5 text-[15px] font-semibold tabular-nums text-neutro-900">
                {formatearPrecio(servicio.precio)}
              </td>
              <td className="py-3.5">
                <EstadoChip estado={servicio.activo ? 'activo' : 'inactivo'} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
