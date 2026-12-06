import { Link } from 'react-router';
import { cn } from '../../../core/lib/cn';
import { formatearHora } from '../../../core/lib/formatear';
import type { EstadoReserva, Reserva } from '../types/reserva.types';

const ESTADOS: Record<EstadoReserva, { etiqueta: string; estilo: string }> = {
  dentro: { etiqueta: 'Dentro', estilo: 'bg-marca-claro text-marca-oscuro' },
  por_llegar: { etiqueta: 'Por llegar', estilo: 'bg-estado-poca-bg text-estado-poca-texto' },
  finalizada: { etiqueta: 'Finalizada', estilo: 'bg-neutro-100 text-neutro-600' },
  cancelada: { etiqueta: 'Cancelada', estilo: 'bg-neutro-100 text-neutro-600' },
  vencida: { etiqueta: 'Vencida', estilo: 'bg-neutro-100 text-neutro-600' },
};

export function ReservasTabla({ reservas }: { reservas: Reserva[] }) {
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
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-chip px-2.5 py-1 text-xs font-semibold',
                    ESTADOS[reserva.estado].estilo,
                  )}
                >
                  <span aria-hidden="true" className="size-1.5 rounded-chip bg-current" />
                  {ESTADOS[reserva.estado].etiqueta}
                </span>
              </td>
              <td className="text-right">
                {reserva.estado === 'dentro' && (
                  <Link
                    to={`/verificar-retiro?estancia=${reserva.estanciaId}`}
                    className="inline-block rounded-btn bg-marca-claro px-4 py-2 text-sm font-semibold text-marca-primario hover:bg-marca-claro/70"
                  >
                    Verificar retiro
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}