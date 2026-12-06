import { AlertCircle, QrCode } from 'lucide-react';
import {
  construirUrlQrEntrada,
  obtenerConfiguracionQrEntrada,
} from '../../../core/config/qrConfig';
import { useAuth } from '../../auth/hooks/useAuth';
import { TarjetaQrEntrada } from '../components/TarjetaQrEntrada';

export function QrEntradaPage() {
  const { status, access } = useAuth();
  const { urlBase, errorConfiguracion } = obtenerConfiguracionQrEntrada();

  if (status === 'loading' || status === 'checking') {
    return (
      <div className="p-6">
        <p className="text-sm text-neutro-600">Cargando código QR de entrada…</p>
      </div>
    );
  }

  if (errorConfiguracion || !urlBase) {
    return (
      <div className="mx-auto max-w-xl p-6">
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <p className="font-semibold">No se pudo generar el código QR</p>
            <p className="mt-1">
              {errorConfiguracion ?? 'La URL pública de acceso no está disponible.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!access?.activa) {
    return (
      <div className="mx-auto max-w-xl p-6">
        <div className="flex flex-col items-center rounded-2xl border border-neutro-300 bg-white p-8 text-center">
          <QrCode className="h-10 w-10 text-neutro-600" />
          <p className="mt-3 text-base font-semibold text-neutro-900">
            Sin parqueadero asignado
          </p>
          <p className="mt-1 text-sm text-neutro-600">
            Necesitas tener un parqueadero activo asignado para visualizar su código QR de entrada.
          </p>
        </div>
      </div>
    );
  }

  const urlDestino = construirUrlQrEntrada(urlBase, access.activa.parqueaderoId, false);

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-xl font-bold text-neutro-900">QR de entrada</h1>
        <p className="mt-1 text-sm text-neutro-600">
          Comparte este código en la entrada de tu parqueadero para que los clientes accedan a
          ParkTuluá.
        </p>
      </div>

      <TarjetaQrEntrada
        nombreParqueadero={access.activa.parqueaderoNombre}
        urlDestino={urlDestino}
      />
    </div>
  );
}
