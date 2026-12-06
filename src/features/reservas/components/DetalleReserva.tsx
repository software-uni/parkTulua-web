import { useEffect, useRef } from 'react';
import { formatearDuracion, formatearFechaHora } from '../../../core/lib/formatear';
import type { Reserva } from '../types/reserva.types';
import { EstadoReservaChip } from './EstadoReservaChip';

interface Props {
  /** Reserva que se está viendo. null = ventana cerrada. */
  reserva: Reserva | null;
  onCerrar: () => void;
}

function filas(reserva: Reserva): [string, string][] {
  const fecha = (iso: string | null) => (iso ? formatearFechaHora(iso) : '—');
  return [
    ['Tipo de vehículo', reserva.tipoVehiculo],
    ['Reservó', fecha(reserva.creadaEn)],
    ['Hora límite de llegada', fecha(reserva.venceEn)],
    ['Entrada', fecha(reserva.horaEntrada)],
    ['Salida', fecha(reserva.horaSalida)],
    ['Duración estimada', formatearDuracion(reserva.duracionMin)],
    ['Conductor', reserva.conCuenta ? 'Con cuenta' : 'Sin cuenta'],
  ];
}

export function DetalleReserva({ reserva, onCerrar }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (reserva && !dialogo.open) dialogo.showModal();
    if (!reserva && dialogo.open) dialogo.close();
  }, [reserva]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="detalle-reserva-titulo"
      onClose={onCerrar}
      className="m-auto w-[min(92vw,440px)] rounded-modal border border-borde-suave bg-neutro-0 p-6 text-neutro-900 backdrop:bg-black/40"
    >
      {reserva && (
        <>
          <div className="flex items-center justify-between gap-3">
            <h2 id="detalle-reserva-titulo" className="text-lg font-bold">
              {reserva.placa ?? 'Sin placa'}
            </h2>
            <EstadoReservaChip estado={reserva.estado} />
          </div>

          <dl className="mt-4 divide-y divide-borde-suave">
            {filas(reserva).map(([etiqueta, valor]) => (
              <div key={etiqueta} className="flex justify-between gap-4 py-2.5 text-sm">
                <dt className="text-neutro-600">{etiqueta}</dt>
                <dd className="text-right font-medium">{valor}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={onCerrar}
              className="rounded-btn border border-neutro-300 px-4 py-2 text-sm font-semibold hover:bg-neutro-100"
            >
              Cerrar
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}