import { cn } from '../../../core/lib/cn';
import type { EstadoReserva } from '../types/reserva.types';

const ESTADOS: Record<EstadoReserva, { etiqueta: string; estilo: string }> = {
  dentro: { etiqueta: 'Dentro', estilo: 'bg-marca-claro text-marca-oscuro' },
  por_llegar: { etiqueta: 'Por llegar', estilo: 'bg-estado-poca-bg text-estado-poca-texto' },
  finalizada: { etiqueta: 'Finalizada', estilo: 'bg-neutro-100 text-neutro-600' },
  cancelada: { etiqueta: 'Cancelada', estilo: 'bg-neutro-100 text-neutro-600' },
  vencida: { etiqueta: 'Vencida', estilo: 'bg-neutro-100 text-neutro-600' },
};

export function EstadoReservaChip({ estado }: { estado: EstadoReserva }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-chip px-2.5 py-1 text-xs font-semibold',
        ESTADOS[estado].estilo,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-chip bg-current" />
      {ESTADOS[estado].etiqueta}
    </span>
  );
}