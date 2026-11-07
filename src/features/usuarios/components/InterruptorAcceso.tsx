import { cn } from '../../../core/lib/cn';

interface Props {
    activo: boolean;
    onChange: (activo: boolean) => void;
    /** Texto que lee un lector de pantalla, p. ej. «Acceso a este parqueadero». */
    etiqueta: string;
    disabled?: boolean;
}

export function InterruptorAcceso({ activo, onChange, etiqueta, disabled = false }: Props) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={activo}
            aria-label={etiqueta}
            disabled={disabled}
            onClick={() => onChange(!activo)}
            className={cn(
                'relative inline-flex h-6 w-11 shrink-0 items-center rounded-chip transition-colors',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-primario',
                'disabled:cursor-not-allowed disabled:opacity-60',
                activo ? 'bg-marca-primario' : 'bg-neutro-300',
            )}
        >
      <span
          aria-hidden="true"
          className={cn(
              'inline-block size-5 rounded-chip bg-neutro-0 shadow transition-transform',
              activo ? 'translate-x-[22px]' : 'translate-x-0.5',
          )}
      />
        </button>
    );
}