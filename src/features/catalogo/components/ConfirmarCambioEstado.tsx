import { useEffect, useRef } from 'react';
import type { Servicio } from '../types/servicio.types';

interface Props {
  /** Servicio que se va a activar o desactivar. null = ventana cerrada. */
  servicio: Servicio | null;
  cargando: boolean;
  error: string | null;
  onConfirmar: () => void;
  onCancelar: () => void;
}

export function ConfirmarCambioEstado({ servicio, cargando, error, onConfirmar, onCancelar }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (servicio && !dialogo.open) dialogo.showModal();
    if (!servicio && dialogo.open) dialogo.close();
  }, [servicio]);

  const desactivando = servicio?.activo ?? false;

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirmar-estado-titulo"
      onCancel={(evento) => {
        // Esc: no cerrar mientras se guarda.
        evento.preventDefault();
        if (!cargando) onCancelar();
      }}
      className="m-auto w-[min(92vw,440px)] rounded-card border border-neutro-300 bg-neutro-0 p-6 text-neutro-900 backdrop:bg-black/40"
    >
      {servicio && (
        <>
          <h2 id="confirmar-estado-titulo" className="text-[18px] font-bold">
            {desactivando ? `¿Desactivar «${servicio.nombre}»?` : `¿Activar «${servicio.nombre}»?`}
          </h2>
          <p className="mt-2 text-[15px] text-neutro-600">
            {desactivando
              ? 'Dejará de ofrecerse a los conductores. No se elimina: las solicitudes anteriores conservan su precio.'
              : 'Volverá a ofrecerse a los conductores.'}
          </p>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-[#dc2626] bg-[#fffbfb] px-3 py-2 text-[13px] font-medium text-[#dc2626]"
            >
              {error}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onCancelar}
              disabled={cargando}
              className="rounded-lg border border-neutro-300 px-4 py-2 text-[14px] font-semibold disabled:opacity-60"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={onConfirmar}
              disabled={cargando}
              className="rounded-lg bg-[#6d5bd0] px-4 py-2 text-[14px] font-semibold text-white hover:bg-[#5f4ec2] disabled:cursor-wait disabled:opacity-70"
            >
              {cargando ? 'Guardando…' : desactivando ? 'Desactivar' : 'Activar'}
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
