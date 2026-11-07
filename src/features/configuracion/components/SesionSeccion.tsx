import { useState } from 'react';
import { LoaderCircle } from 'lucide-react';
import { useAuth } from '../../auth/hooks/useAuth';
import { tieneContrasena } from '../../auth/lib/proveedores';

type EstadoEnvio = 'inactivo' | 'enviando' | 'enviado' | 'error';

const BOTON =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-[12px] border border-neutro-300 bg-neutro-0 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-neutro-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-primario disabled:cursor-wait disabled:opacity-60';

export function SesionSeccion() {
  const { user, resetPassword, signOut } = useAuth();
  const [envio, setEnvio] = useState<EstadoEnvio>('inactivo');
  const [saliendo, setSaliendo] = useState(false);
  const [errorSalida, setErrorSalida] = useState(false);

  const correo = user?.email ?? '';
  const puedeCambiar = tieneContrasena(user) && correo !== '';

  async function cambiarContrasena() {
    setEnvio('enviando');
    try {
      await resetPassword(correo);
      setEnvio('enviado');
    } catch (error) {
      console.error('No se pudo enviar el correo de restablecimiento', error);
      setEnvio('error');
    }
  }

  async function cerrarSesion() {
    setSaliendo(true);
    setErrorSalida(false);
    try {
      // Al quedar la sesión en 'out', el guard de rutas redirige al inicio de sesión.
      await signOut();
    } catch (error) {
      console.error('No se pudo cerrar la sesión', error);
      setErrorSalida(true);
      setSaliendo(false);
    }
  }

  return (
    <section
      aria-labelledby="sesion-titulo"
      className="flex flex-col gap-4 rounded-card border border-neutro-300 bg-neutro-0 px-6 py-5"
    >
      <h2 id="sesion-titulo" className="text-base font-bold text-neutro-900">
        3 · Sesión
      </h2>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-neutro-900">Contraseña</p>
          <p className="text-[13px] text-neutro-600">
            {puedeCambiar
              ? 'Te enviaremos un correo para cambiarla.'
              : 'Entras con Google, así que tu contraseña la gestiona tu cuenta de Google.'}
          </p>
        </div>
        {puedeCambiar && (
          <button
            type="button"
            onClick={() => void cambiarContrasena()}
            disabled={envio === 'enviando'}
            className={`${BOTON} text-neutro-900`}
          >
            {envio === 'enviando' && (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            )}
            {envio === 'enviando' ? 'Enviando…' : 'Cambiar contraseña'}
          </button>
        )}
      </div>

      {envio === 'enviado' && (
        <p role="status" className="rounded-card bg-estado-disponible-bg px-4 py-3 text-sm text-estado-disponible-texto">
          Te enviamos un correo a {correo} para que cambies tu contraseña.
        </p>
      )}
      {envio === 'error' && (
        <p role="alert" className="rounded-card bg-estado-lleno-bg px-4 py-3 text-sm text-estado-lleno-texto">
          No pudimos enviar el correo. Inténtalo de nuevo en unos segundos.
        </p>
      )}

      <hr className="border-neutro-300/70" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-neutro-900">Cerrar sesión</p>
          <p className="text-[13px] text-neutro-600">Saldrás del panel en este dispositivo.</p>
        </div>
        <button
          type="button"
          onClick={() => void cerrarSesion()}
          disabled={saliendo}
          className={`${BOTON} text-estado-lleno`}
        >
          {saliendo && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
          {saliendo ? 'Cerrando sesión…' : 'Cerrar sesión'}
        </button>
      </div>
      {errorSalida && (
        <p role="alert" className="rounded-card bg-estado-lleno-bg px-4 py-3 text-sm text-estado-lleno-texto">
          No se pudo cerrar la sesión. Inténtalo de nuevo.
        </p>
      )}
    </section>
  );
}
