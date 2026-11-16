import { useState } from 'react';
import { EstadoChip } from '../../../shared/components/EstadoChip';
import { useCambiarEstadoServicio } from '../hooks/useCambiarEstadoServicio';
import { formatearDuracion, formatearPrecio } from '../lib/formatos';
import type { Servicio } from '../types/servicio.types';
import { ConfirmarCambioEstado } from './ConfirmarCambioEstado';
import { FormularioServicio } from './FormularioServicio';

export function ServiciosTabla({ servicios }: { servicios: Servicio[] }) {
  const [pendiente, setPendiente] = useState<Servicio | null>(null);
  const [editando, setEditando] = useState<Servicio | null>(null);
  const cambiarEstado = useCambiarEstadoServicio();

  function cerrar() {
    setPendiente(null);
    cambiarEstado.reset();
  }

  function confirmar() {
    if (!pendiente) return;
    cambiarEstado.mutate({ servicio: pendiente, activo: !pendiente.activo }, { onSuccess: cerrar });
  }

  return (
    <>
      <div className="overflow-x-auto rounded-card border border-neutro-300 bg-neutro-0 px-6 py-2">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="text-[13px] font-medium text-neutro-600">
              <th scope="col" className="py-2.5 font-medium">Servicio</th>
              <th scope="col" className="w-[180px] py-2.5 font-medium">Duración estimada</th>
              <th scope="col" className="w-[140px] py-2.5 font-medium">Precio</th>
              <th scope="col" className="w-[130px] py-2.5 font-medium">Estado</th>
              <th scope="col" className="w-[220px] py-2.5 text-right font-medium">
                <span className="sr-only">Acciones</span>
              </th>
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
                
                 <td className="py-3.5">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditando(servicio)}
                      aria-label={`Editar ${servicio.nombre}`}
                      className="w-[84px] rounded-lg border border-neutro-300 px-3 py-1.5 text-center text-[13px] font-semibold text-neutro-900 hover:border-[#6d5bd0] hover:text-[#6d5bd0]"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendiente(servicio)}
                      aria-label={`${servicio.activo ? 'Desactivar' : 'Activar'} ${servicio.nombre}`}
                      className="w-[104px] rounded-lg border border-neutro-300 px-3 py-1.5 text-center text-[13px] font-semibold text-neutro-900 hover:border-[#6d5bd0] hover:text-[#6d5bd0]"
                    >
                      {servicio.activo ? 'Desactivar' : 'Activar'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <FormularioServicio
        abierto={editando !== null}
        parqueaderoId={editando?.parqueaderoId ?? ''}
        servicio={editando}
        onCerrar={() => setEditando(null)}
      />

      <ConfirmarCambioEstado
        servicio={pendiente}
        cargando={cambiarEstado.isPending}
        error={cambiarEstado.error?.message ?? null}
        onConfirmar={confirmar}
        onCancelar={cerrar}
      />
    </>
  );
}
