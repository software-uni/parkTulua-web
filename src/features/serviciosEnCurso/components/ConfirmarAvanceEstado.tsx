import { useEffect, useRef } from 'react';
import { siguienteEstado } from '../lib/estados';
import type { ServicioEnCurso } from '../types/serviciosEnCurso.types';

interface Props {
  /** Servicio que va a cambiar de estado. null = ventana cerrada. */
  servicio: ServicioEnCurso | null;
  cargando: boolean;
  error: string | null;
  onConfirmar: () => void;
  onCancelar: () => void;
}

export function ConfirmarAvanceEstado({ servicio, cargando, error, onConfirmar, onCancelar }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (servicio && !dialogo.open) dialogo.showModal();
    if (!servicio && dialogo.open) dialogo.close();
  }, [servicio]);

  const completando = servicio ? siguienteEstado(servicio.estado) === 'completado' : false;

  return (
    <dialog
      ref={ref}
      aria-labelledby="avance-estado-titulo"
      onCancel={(evento) => {
        // Esc: no cerrar mientras se guarda.
        evento.preventDefault();
        if (!cargando) onCancelar();
      }}
      className="m-auto w-[min(92vw,440px)] rounded-card border border-neutro-300 bg-neutro-0 p-6 text-neutro-900 backdrop:bg-black/40"
    >
      {servicio && (
        <>
          <h2 id="avance-estado-titulo" className="text-[18px] font-bold">
            {completando
              ? `¿Marcar «${servicio.nombre}» como completado?`
              : `¿Iniciar «${servicio.nombre}»?`}
          </h2>
          <p className="mt-2 text-[15px] text-neutro-600">
            {completando
              ? 'Saldrá de la lista de servicios en curso.'
              : 'Pasará a «En proceso».'}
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
              {cargando ? 'Guardando…' : completando ? 'Completar' : 'Iniciar'}
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
