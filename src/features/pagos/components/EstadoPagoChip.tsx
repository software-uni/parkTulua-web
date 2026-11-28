import { cn } from '../../../core/lib/cn';
import { ETIQUETA_ESTADO_PAGO, type EstadoPago } from '../types/pago.types';

const ESTILOS: Record<EstadoPago, { chip: string; punto: string }> = {
    aprobado: { chip: 'bg-estado-disponible-bg text-estado-disponible-texto', punto: 'bg-estado-disponible' },
    pendiente: { chip: 'bg-estado-poca-bg text-estado-poca-texto', punto: 'bg-estado-poca' },
    rechazado: { chip: 'bg-estado-lleno-bg text-estado-lleno-texto', punto: 'bg-estado-lleno' },
};

export function EstadoPagoChip({ estado }: { estado: EstadoPago }) {
    const estilo = ESTILOS[estado];
    return (
        <span className={cn('inline-flex items-center gap-1.5 rounded-chip px-2.5 py-1 text-xs font-semibold', estilo.chip)}>
      <span aria-hidden="true" className={cn('size-1.5 rounded-chip', estilo.punto)} />
            {ETIQUETA_ESTADO_PAGO[estado]}
    </span>
    );
}