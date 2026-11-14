import { cn } from '../../core/lib/cn';

export interface OpcionFiltro<T extends string> {
  valor: T;
  etiqueta: string;
}

interface Props<T extends string> {
  valor: T;
  onChange: (valor: T) => void;
  opciones: ReadonlyArray<OpcionFiltro<T>>;
  conteos: Record<T, number>;
  etiquetaGrupo?: string;
}

export function FiltrosEstado<T extends string>({
  valor,
  onChange,
  opciones,
  conteos,
  etiquetaGrupo = 'Filtrar por estado',
}: Props<T>) {
  return (
    <div role="group" aria-label={etiquetaGrupo} className="flex gap-2">
      {opciones.map((opcion) => {
        const activo = opcion.valor === valor;
        return (
          <button
            key={opcion.valor}
            type="button"
            aria-pressed={activo}
            onClick={() => onChange(opcion.valor)}
            className={cn(
              'rounded-chip border px-[18px] py-[9px] text-sm font-semibold transition-colors',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-primario',
              activo
                ? 'border-marca-primario bg-marca-primario text-neutro-0'
                : 'border-neutro-300 bg-neutro-0 text-neutro-600 hover:bg-neutro-100',
            )}
          >
            {opcion.etiqueta} · {conteos[opcion.valor]}
          </button>
        );
      })}
    </div>
  );
}
