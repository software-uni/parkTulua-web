import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useGuardarServicio } from '../hooks/useGuardarServicio';
import type { Servicio } from '../types/servicio.types';

interface Props {
  abierto: boolean;
  parqueaderoId: string;
  /** Servicio a editar. null = crear uno nuevo. */
  servicio: Servicio | null;
  onCerrar: () => void;
}

interface Campos {
  nombre: string;
  precio: number;
  duracionMin: number;
}

const claseInput =
  'mt-1.5 w-full rounded-lg border border-neutro-300 bg-neutro-0 px-3 py-2 text-[15px] text-neutro-900 outline-none focus:border-[#6d5bd0] aria-[invalid=true]:border-[#dc2626]';

export function FormularioServicio({ abierto, parqueaderoId, servicio, onCerrar }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const guardar = useGuardarServicio();
  const editando = servicio !== null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Campos>({ mode: 'onTouched' });

  // Abrir/cerrar la ventana y cargar los valores cada vez que se abre.
  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (abierto && !dialogo.open) {
      reset({
        nombre: servicio?.nombre ?? '',
        precio: servicio?.precio ?? ('' as unknown as number),
        duracionMin: servicio?.duracionMin ?? ('' as unknown as number),
      });
      guardar.reset();
      dialogo.showModal();
    }
    if (!abierto && dialogo.open) dialogo.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto, servicio]);

  function enviar(campos: Campos) {
    guardar.mutate(
      {
        parqueaderoId,
        servicio,
        datos: {
          nombre: campos.nombre.trim(),
          precio: campos.precio,
          duracionMin: campos.duracionMin,
        },
      },
      { onSuccess: onCerrar },
    );
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="formulario-servicio-titulo"
      onCancel={(evento) => {
        // Esc: no cerrar mientras se guarda.
        evento.preventDefault();
        if (!guardar.isPending) onCerrar();
      }}
      className="m-auto w-[min(92vw,480px)] rounded-card border border-neutro-300 bg-neutro-0 p-6 text-neutro-900 backdrop:bg-black/40"
    >
      <h2 id="formulario-servicio-titulo" className="text-[18px] font-bold">
        {editando ? 'Editar servicio' : 'Nuevo servicio'}
      </h2>
      {editando && (
        <p className="mt-1 text-[13px] text-neutro-600">
          Cambiar el precio no modifica las solicitudes que ya existen.
        </p>
      )}

      <form onSubmit={handleSubmit(enviar)} noValidate className="mt-5 space-y-4">
        <div>
          <label htmlFor="servicio-nombre" className="text-[14px] font-semibold">
            Nombre
          </label>
          <input
            id="servicio-nombre"
            type="text"
            autoComplete="off"
            aria-invalid={errors.nombre ? true : undefined}
            className={claseInput}
            {...register('nombre', {
              validate: (valor) => valor.trim() !== '' || 'El nombre es obligatorio.',
            })}
          />
          {errors.nombre && (
            <p role="alert" className="mt-1 text-[13px] font-medium text-[#dc2626]">
              {errors.nombre.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="servicio-precio" className="text-[14px] font-semibold">
              Precio (COP)
            </label>
            <input
              id="servicio-precio"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              aria-invalid={errors.precio ? true : undefined}
              className={claseInput}
              {...register('precio', {
                valueAsNumber: true,
                validate: (valor) =>
                  (Number.isFinite(valor) && valor >= 0) || 'El precio debe ser 0 o mayor.',
              })}
            />
            {errors.precio && (
              <p role="alert" className="mt-1 text-[13px] font-medium text-[#dc2626]">
                {errors.precio.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="servicio-duracion" className="text-[14px] font-semibold">
              Duración (min)
            </label>
            <input
              id="servicio-duracion"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              aria-invalid={errors.duracionMin ? true : undefined}
              className={claseInput}
              {...register('duracionMin', {
                valueAsNumber: true,
                validate: (valor) =>
                  (Number.isInteger(valor) && valor > 0) ||
                  'La duración debe ser mayor a 0 minutos.',
              })}
            />
            {errors.duracionMin && (
              <p role="alert" className="mt-1 text-[13px] font-medium text-[#dc2626]">
                {errors.duracionMin.message}
              </p>
            )}
          </div>
        </div>

        {guardar.error && (
          <p
            role="alert"
            className="rounded-lg border border-[#dc2626] bg-[#fffbfb] px-3 py-2 text-[13px] font-medium text-[#dc2626]"
          >
            {guardar.error.message}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCerrar}
            disabled={guardar.isPending}
            className="rounded-lg border border-neutro-300 px-4 py-2 text-[14px] font-semibold disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={guardar.isPending}
            className="rounded-lg bg-[#6d5bd0] px-4 py-2 text-[14px] font-semibold text-white hover:bg-[#5f4ec2] disabled:cursor-wait disabled:opacity-70"
          >
            {guardar.isPending ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear servicio'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
