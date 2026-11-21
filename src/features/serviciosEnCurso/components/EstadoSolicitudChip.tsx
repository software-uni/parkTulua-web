import { cn } from '../../../core/lib/cn';
import { ETIQUETA_ESTADO } from '../lib/estados';
import type { EstadoServicioActivo } from '../types/serviciosEnCurso.types';

// Colores del Figma (D-10): morado para «En proceso», ámbar para «En espera».
const ESTILOS: Record<EstadoServicioActivo, { chip: string; punto: string }> = {
  en_proceso: { chip: 'bg-marca-claro text-[#5848b8]', punto: 'bg-marca-primario' },
  en_espera: { chip: 'bg-[#fef3c7] text-[#92400e]', punto: 'bg-[#f59e0b]' },
};

export function EstadoSolicitudChip({ estado }: { estado: EstadoServicioActivo }) {
  const estilo = ESTILOS[estado];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-chip px-2.5 py-1 text-xs font-semibold',
        estilo.chip,
      )}
    >
      <span aria-hidden="true" className={cn('size-1.5 rounded-chip', estilo.punto)} />
      {ETIQUETA_ESTADO[estado]}
    </span>
  );
}
