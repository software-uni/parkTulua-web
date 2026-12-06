import { useState } from 'react';
import { Link } from 'react-router';
import { formatearHora } from '../../../core/lib/formatear';
import type { Reserva } from '../types/reserva.types';
import { DetalleReserva } from './DetalleReserva';
import { EstadoReservaChip } from './EstadoReservaChip';

export function ReservasTabla({ reservas }: { reservas: Reserva[] }) {
  const [seleccionadaId, setSeleccionadaId] = useState<string | null>(null);
  // Se guarda el id para que el detalle muestre los datos nuevos en cada refresco.
  const seleccionada = reservas.find((r) => r.id === seleccionadaId) ?? null;

  return (
    <div className="overflow-x-auto rounded-card border border-borde-suave bg-neutro-0 p-6">
      <table className="w-full min-w-[640px] border-collapse text-left">
        <thead>
          <tr className="text-[13px] text-neutro-600">
            <th scope="col" className="w-[150px] py-2 font-medium">Hora</th>
            <th scope="col" className="w-[260px] py-2 font-medium">Vehículo</th>
            <th scope="col" className="w-[180px] py-2 font-medium">Estado</th>
            <th scope="col" className="py-2">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {reservas.map((reserva) => (
            <tr key={reserva.id} className="h-14 border-b border-borde-suave">
              {/* Si ya entró, la hora de entrada; si no, la hora límite para llegar. */}
              <td className="text-sm text-neutro-900">
                {formatearHora(reserva.horaEntrada ?? reserva.venceEn)}
              </td>
              <td className="py-2.5">
                <p className="text-[15px] font-semibold text-neutro-900">
                  {reserva.placa ?? 'Sin placa'}
                </p>
                <p className="text-xs text-neutro-600">{reserva.tipoVehiculo}</p>
              </td>
              <td>
                <EstadoReservaChip estado={reserva.estado} />
              </td>
              <td className="text-right">
                {reserva.estado === 'dentro' ? (
                  <Link
                    to={`/verificar-retiro?estancia=${reserva.estanciaId}`}
                    className="inline-block rounded-btn bg-marca-claro px-4 py-2 text-sm font-semibold text-marca-primario hover:bg-marca-claro/70"
                  >
                    Verificar retiro
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSeleccionadaId(reserva.id)}
                    aria-label={`Ver detalle de ${reserva.placa ?? 'vehículo sin placa'}`}
                    className="rounded-btn border border-neutro-300 px-4 py-2 text-sm font-medium text-neutro-900 hover:bg-neutro-100"
                  >
                    Ver detalle
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <DetalleReserva reserva={seleccionada} onCerrar={() => setSeleccionadaId(null)} />
    </div>
  );
}