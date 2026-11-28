import { useState } from 'react';
import { formatearDuracion } from '../../catalogo/lib/formatos';
import { useAvanzarEstadoServicio } from '../hooks/useAvanzarEstadoServicio';
import type { ServicioEnCurso } from '../types/serviciosEnCurso.types';
import { ConfirmarAvanceEstado } from './ConfirmarAvanceEstado';
import { EstadoSolicitudChip } from './EstadoSolicitudChip';

/** «Carro · 90 min»; si falta alguno de los dos datos, solo se muestra el otro. */
function textoInformacion(servicio: ServicioEnCurso): string {
  const partes = [servicio.tipoVehiculo, servicio.duracionMin === null ? null : formatearDuracion(servicio.duracionMin)];
  return partes.filter(Boolean).join(' · ') || '—';
}

export function ServiciosEnCursoTabla({ servicios }: { servicios: ServicioEnCurso[] }) {
  const [pendiente, setPendiente] = useState<ServicioEnCurso | null>(null);
  const avanzar = useAvanzarEstadoServicio();

  function cerrar() {
    setPendiente(null);
    avanzar.reset();
  }

  function confirmar() {
    if (!pendiente) return;
    avanzar.mutate(pendiente, { onSuccess: cerrar });
  }

  return (
    <>
      <div className="overflow-x-auto rounded-card border border-neutro-300 bg-neutro-0 px-6 py-2">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="text-[13px] font-medium text-neutro-600">
              <th scope="col" className="py-2.5 font-medium">Servicio</th>
              <th scope="col" className="w-[220px] py-2.5 font-medium">Información</th>
              <th scope="col" className="w-[180px] py-2.5 font-medium">Estado</th>
              <th scope="col" className="w-[180px] py-2.5 text-right font-medium">
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {servicios.map((servicio) => (
              <tr key={servicio.id} className="border-b border-neutro-300/70 last:border-b-0">
                <td className="py-3.5 text-[15px] font-semibold text-neutro-900">{servicio.nombre}</td>
                <td className="py-3.5 text-[15px] text-neutro-600">{textoInformacion(servicio)}</td>
                <td className="py-3.5">
                  <EstadoSolicitudChip estado={servicio.estado} />
                </td>
                <td className="py-3.5">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setPendiente(servicio)}
                      aria-label={`Cambiar estado de ${servicio.nombre}`}
                      className="w-[141px] rounded-lg border border-neutro-300 px-4 py-2 text-center text-[14px] font-medium text-neutro-900 hover:border-[#6d5bd0] hover:text-[#6d5bd0]"
                    >
                      Cambiar estado
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmarAvanceEstado
        servicio={pendiente}
        cargando={avanzar.isPending}
        error={avanzar.error?.message ?? null}
        onConfirmar={confirmar}
        onCancelar={cerrar}
      />
    </>
  );
}
