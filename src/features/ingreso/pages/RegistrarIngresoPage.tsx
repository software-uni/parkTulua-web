import { useState, type FormEvent } from 'react';
import { Scanner, type IDetectedBarcode } from '@yudiel/react-qr-scanner';
import { Link } from 'react-router';
import { useAuth } from '../../auth/hooks/useAuth';
import { useRegistrarIngreso } from '../hooks/useRegistrarIngreso';
import {
  LONGITUD_CODIGO_MANUAL,
  mensajeDeIngresoRechazado,
} from '../lib/mensajesIngreso';

const ERROR_CAMARA =
  'No pudimos abrir la cámara. Revisa el permiso del navegador o escribe el código manual.';

export function RegistrarIngresoPage() {
  const { access } = useAuth();
  const registrar = useRegistrarIngreso();
  const [camaraActiva, setCamaraActiva] = useState(true);
  const [errorCamara, setErrorCamara] = useState<string | null>(null);
  const [codigo, setCodigo] = useState('');

  const resultado = registrar.data;
  const aceptado = resultado?.ok ? resultado : null;
  const rechazo = resultado && !resultado.ok ? mensajeDeIngresoRechazado(resultado.motivo) : null;
  // Mientras se valida o se muestra el resultado, la cámara queda en pausa.
  const pausada = registrar.isPending || Boolean(resultado);

  function alLeer(detectados: IDetectedBarcode[]) {
    const qr = detectados[0]?.rawValue;
    if (!qr || pausada) return;
    registrar.mutate({ tipo: 'qr', qr });
  }

  function enviarManual(evento: FormEvent) {
    evento.preventDefault();
    const parqueaderoId = access?.activa.parqueaderoId;
    if (!parqueaderoId || codigo.length !== LONGITUD_CODIGO_MANUAL) return;
    registrar.mutate({ tipo: 'manual', parqueaderoId, codigo });
  }

  function otroIngreso() {
    registrar.reset();
    setCodigo('');
    setErrorCamara(null);
  }

  return (
    <section className="flex flex-col gap-6 p-8">
      <header>
        <h1 className="text-2xl font-bold text-neutro-900">Registrar ingreso</h1>
        <p className="mt-1 text-sm text-neutro-600">
          Escanea el QR de la reserva. Al aceptarlo, el conductor recibe su código de retiro.
        </p>
      </header>

      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <div className="w-full rounded-card border border-borde-suave bg-neutro-0 p-6 lg:w-[480px]">
          <h2 className="mb-3 text-lg font-semibold text-neutro-900">Escanear QR</h2>
          {camaraActiva ? (
            <div className="overflow-hidden rounded-card">
              <Scanner
                onScan={alLeer}
                onError={() => setErrorCamara(ERROR_CAMARA)}
                paused={pausada}
                formats={['qr_code']}
                constraints={{ facingMode: 'environment' }}
                sound={false}
              />
            </div>
          ) : (
            <p className="text-sm text-neutro-600">La cámara está apagada.</p>
          )}
          {errorCamara && (
            <p role="alert" className="mt-3 text-sm font-medium text-estado-lleno-texto">{errorCamara}</p>
          )}
          <button
            type="button"
            onClick={() => setCamaraActiva((activa) => !activa)}
            className="mt-3 rounded-btn border border-neutro-300 px-4 py-2 text-sm font-medium hover:bg-neutro-100"
          >
            {camaraActiva ? 'Apagar cámara' : 'Encender cámara'}
          </button>
        </div>

        <div className="flex w-full flex-col gap-4 lg:w-[380px]">
          {registrar.isPending && (
            <p role="status" className="rounded-btn bg-marca-claro px-3 py-2 text-sm font-medium text-marca-oscuro">
              Validando…
            </p>
          )}
          {aceptado && (
            <div role="status" className="flex flex-col gap-3 rounded-card border border-estado-disponible bg-estado-disponible-bg p-4 text-estado-disponible-texto">
              <p className="font-semibold">Ingreso registrado</p>
              <p className="text-sm">El código de retiro del conductor ya está activo.</p>
              <div className="flex gap-3">
                <button type="button" onClick={otroIngreso}
                  className="rounded-btn bg-marca-primario px-4 py-2 text-sm font-semibold text-neutro-0">
                  Escanear otro
                </button>
                <Link to="/reservas" className="rounded-btn border border-neutro-300 bg-neutro-0 px-4 py-2 text-sm font-medium text-neutro-900">
                  Ver reservas
                </Link>
              </div>
            </div>
          )}
          {rechazo && (
            <div role="alert" className="flex flex-col gap-3 rounded-card border border-estado-lleno bg-estado-lleno-bg p-4 text-estado-lleno-texto">
              <p className="text-sm font-semibold">{rechazo}</p>
              <button type="button" onClick={otroIngreso}
                className="w-fit rounded-btn border border-estado-lleno px-4 py-2 text-sm font-semibold">
                Intentar de nuevo
              </button>
            </div>
          )}
          {registrar.isError && (
            <p role="alert" className="rounded-btn bg-estado-lleno-bg px-3 py-2 text-sm font-medium text-estado-lleno-texto">
              {registrar.error.message}
            </p>
          )}

          <form onSubmit={enviarManual} className="flex flex-col gap-3 rounded-card border border-borde-suave bg-neutro-0 p-6">
            <h2 className="text-lg font-semibold text-neutro-900">Código manual</h2>
            <p className="text-sm text-neutro-600">Si el QR no se puede leer, escribe el código de 8 caracteres.</p>
            <input
              value={codigo}
              onChange={(e) =>
                setCodigo(e.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, LONGITUD_CODIGO_MANUAL))
              }
              disabled={registrar.isPending}
              autoComplete="off"
              aria-label="Código manual de 8 caracteres"
              className="rounded-btn border border-borde-suave px-3 py-2.5 text-lg font-semibold tracking-widest text-neutro-900 focus-visible:outline-2 focus-visible:outline-marca-primario"
            />
            <button
              type="submit"
              disabled={codigo.length !== LONGITUD_CODIGO_MANUAL || registrar.isPending}
              className="rounded-[10px] bg-marca-primario p-3 text-[15px] font-semibold text-neutro-0 hover:bg-marca-oscuro disabled:cursor-not-allowed disabled:opacity-50"
            >
              Registrar ingreso
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}