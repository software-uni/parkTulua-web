 import { cn } from '../../core/lib/cn';

export type EstadoActivo = 'activo' | 'inactivo';

const ETIQUETA: Record<EstadoActivo, string> = {
  activo: 'Activo',
  inactivo: 'Inactivo',
};

const ESTILOS: Record<EstadoActivo, { chip: string; punto: string }> = {
  activo: {
    chip: 'bg-estado-disponible-bg text-estado-disponible-texto',
    punto: 'bg-estado-disponible',
  },
  inactivo: { chip: 'bg-[#f0eff6] text-neutro-600', punto: 'bg-neutro-600/50' },
};

export function EstadoChip({ estado }: { estado: EstadoActivo }) {
  const estilo = ESTILOS[estado];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-chip px-2.5 py-1 text-xs font-semibold',
        estilo.chip,
      )}
    >
      <span aria-hidden="true" className={cn('size-1.5 rounded-chip', estilo.punto)} />
      {ETIQUETA[estado]}
    </span>
  );
}