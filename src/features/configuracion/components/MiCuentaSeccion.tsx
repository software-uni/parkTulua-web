import { useEffect, useId, useState, type FormEvent } from 'react';
import { LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../auth/hooks/useAuth';
import { cn } from '../../../core/lib/cn';
import { guardarNombre, obtenerNombre } from '../api/miCuentaApi';

type EstadoGuardado = 'inactivo' | 'guardando' | 'guardado' | 'error';

const NOMBRE_MIN = 2;
const NOMBRE_MAX = 80;

const BOTON =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-card px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-primario disabled:cursor-not-allowed disabled:opacity-60';

const CAMPO =
  'w-full rounded-btn border border-neutro-300 bg-neutro-0 px-3 py-2.5 text-sm text-neutro-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-primario';

function validarNombre(valor: string): string | null {
  const nombre = valor.trim();
  if (nombre === '') return 'El nombre es obligatorio.';
  if (nombre.length < NOMBRE_MIN) return `Escribe al menos ${NOMBRE_MIN} caracteres.`;
  if (nombre.length > NOMBRE_MAX) return `Máximo ${NOMBRE_MAX} caracteres.`;
  return null;
}

export function MiCuentaSeccion() {
  const { user } = useAuth();
  const idNombre = useId();
  const idCorreo = useId();

  const [nombreGuardado, setNombreGuardado] = useState('');
  const [nombre, setNombre] = useState('');
  const [errorNombre, setErrorNombre] = useState<string | null>(null);
  const [estado, setEstado] = useState<EstadoGuardado>('inactivo');
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(false);
  const [intento, setIntento] = useState(0);

  const correo = user?.email ?? '';
  const hayCambios = nombre.trim() !== nombreGuardado.trim();
  const bloqueado = !user || cargando || errorCarga || estado === 'guardando';

  function reintentar() {
    toast.dismiss('mi-cuenta-load-error');
    setErrorCarga(false);
    setCargando(true);
    setIntento((n) => n + 1);
  }

  useEffect(() => {
    if (!user) return;
    let activo = true;
    obtenerNombre(user.uid)
      .then((n) => {
        if (!activo) return;
        toast.dismiss('mi-cuenta-load-error');
        setNombreGuardado(n);
        setNombre(n);
        setErrorCarga(false);
      })
      .catch((e) => {
        console.error('No se pudo cargar el nombre', e);
        if (activo) {
          setErrorCarga(true);
          toast.error('No pudimos cargar tu nombre.', {
            id: 'mi-cuenta-load-error',
            description: 'Reinténtalo para volver a consultar tu perfil.',
            action: {
              label: 'Reintentar',
              onClick: reintentar,
            },
            duration: Number.POSITIVE_INFINITY,
          });
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [user, intento]);

  function cambiarNombre(valor: string) {
    toast.dismiss('mi-cuenta-load-error');
    setNombre(valor);
    setEstado('inactivo');
    if (errorNombre) setErrorNombre(validarNombre(valor));
  }

  function cancelar() {
    setNombre(nombreGuardado);
    setErrorNombre(null);
    setEstado('inactivo');
  }

  async function guardar(evento: FormEvent) {
    evento.preventDefault();
    const error = validarNombre(nombre);
    setErrorNombre(error);
    if (error || !user) return;

    setEstado('guardando');
    toast.dismiss('mi-cuenta-save-error');
    try {
      await guardarNombre(user.uid, nombre.trim());
      setNombreGuardado(nombre.trim());
      setNombre(nombre.trim());
      setEstado('guardado');
      toast.success('Tu nombre se actualizó.', {
        id: 'mi-cuenta-save-success',
        description: 'Los cambios quedaron guardados en tu perfil.',
      });
    } catch (err) {
      console.error('No se pudo guardar el nombre', err);
      setEstado('error');
      toast.error('No pudimos guardar el cambio.', {
        id: 'mi-cuenta-save-error',
        description: 'Inténtalo de nuevo en unos segundos.',
      });
    }
  }

  return (
    <section
      aria-labelledby="mi-cuenta-titulo"
      className="flex flex-col gap-4 rounded-card border border-neutro-300 bg-neutro-0 px-6 py-5"
    >
      <h2 id="mi-cuenta-titulo" className="text-base font-bold text-neutro-900">
        1 · Mi cuenta
      </h2>

      <form onSubmit={(e) => void guardar(e)} noValidate className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={idNombre} className="text-[13px] font-semibold text-neutro-900">
              Nombre completo
            </label>
            <input
              id={idNombre}
              type="text"
              value={nombre}
              onChange={(e) => cambiarNombre(e.target.value)}
              onBlur={() => setErrorNombre(validarNombre(nombre))}
              aria-invalid={errorNombre !== null}
              aria-describedby={errorNombre ? `${idNombre}-error` : undefined}
              disabled={bloqueado}
              className={CAMPO}
            />
            {cargando && user && (
              <p role="status" className="text-[12px] text-neutro-600">
                Cargando tu nombre…
              </p>
            )}
            {errorNombre && (
              <p id={`${idNombre}-error`} role="alert" className="text-[13px] text-estado-lleno-texto">
                {errorNombre}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={idCorreo} className="text-[13px] font-semibold text-neutro-900">
              Correo electrónico
            </label>
            <input
              id={idCorreo}
              type="email"
              value={correo}
              readOnly
              aria-describedby={`${idCorreo}-ayuda`}
              className={cn(CAMPO, 'cursor-not-allowed bg-neutro-100')}
            />
            <p id={`${idCorreo}-ayuda`} className="text-[12px] text-neutro-600">
              Lo gestiona tu inicio de sesión.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={cancelar}
            disabled={!hayCambios || bloqueado}
            className={`${BOTON} border border-neutro-300 bg-neutro-0 text-neutro-900 hover:bg-neutro-100`}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!hayCambios || bloqueado}
            className={`${BOTON} bg-marca-primario text-neutro-0 hover:bg-marca-oscuro`}
          >
            {estado === 'guardando' && (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            )}
            {estado === 'guardando' ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </div>

        {errorCarga && (
          <p role="alert" className="text-[12px] text-estado-lleno-texto">
            No pudimos cargar tu nombre. Reinténtalo desde el toast.
          </p>
        )}
      </form>
    </section>
  );
}