import { useEffect, useRef } from 'react';
import { cn } from '../../../core/lib/cn';
import { LONGITUD_CODIGO } from '../lib/mensajesRetiro';

interface Props {
  valor: string;
  onChange: (valor: string) => void;
  deshabilitado?: boolean;
  conError?: boolean;
  focoToken?: number;
}

/** Seis casillas como en el diseño; por debajo hay un solo campo real para escribir o pegar. */
export function CodigoSeisDigitos({
  valor,
  onChange,
  deshabilitado,
  conError,
  focoToken = 0,
}: Props) {
  const entrada = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focoToken > 0) entrada.current?.focus();
  }, [focoToken]);

  return (
    <div
      className="relative flex gap-2 focus-within:[&>div]:border-marca-primario"
      onClick={() => entrada.current?.focus()}
    >
      <input
        ref={entrada}
        value={valor}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, LONGITUD_CODIGO))}
        disabled={deshabilitado}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={LONGITUD_CODIGO}
        aria-label="Código de retiro de 6 dígitos"
        aria-invalid={conError}
        className="absolute inset-0 z-10 cursor-text opacity-0"
      />
      {Array.from({ length: LONGITUD_CODIGO }, (_, i) => (
        <div
          key={i}
          aria-hidden="true"
          className={cn(
            'flex h-[54px] min-w-0 flex-1 items-center justify-center rounded-btn border text-[22px] font-bold text-marca-primario',
            valor[i] ? 'border-[1.5px] border-acento bg-neutro-0' : 'border-borde-suave bg-fondo-app',
            conError && 'border-estado-lleno',
          )}
        >
          {valor[i]}
        </div>
      ))}
    </div>
  );
}