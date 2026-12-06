import { useRef } from 'react';
import { Download, Printer, QrCode } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { notificar } from '../../../core/notificaciones';

interface TarjetaQrEntradaProps {
  nombreParqueadero: string;
  urlDestino: string;
}

const PASOS_USO = [
  {
    numero: '1',
    titulo: 'Descarga o imprime el código',
    descripcion: 'Obtén el archivo en imagen PNG o imprímelo directamente en hoja limpia.',
  },
  {
    numero: '2',
    titulo: 'Colócalo en un lugar visible',
    descripcion: 'Ubica el código QR en la entrada o punto de acceso principal del parqueadero.',
  },
  {
    numero: '3',
    titulo: 'Los clientes lo escanean',
    descripcion: 'Al escanearlo con su teléfono, abrirán directamente la página de acceso de ParkTuluá.',
  },
] as const;

function nombreArchivoQr(nombreParqueadero: string): string {
  const slug = nombreParqueadero
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return `qr-entrada-${slug || 'parktulua'}.png`;
}

export function TarjetaQrEntrada({ nombreParqueadero, urlDestino }: TarjetaQrEntradaProps) {
  const canvasExportRef = useRef<HTMLCanvasElement | null>(null);

  function manejarDescargarPng() {
    const canvas = canvasExportRef.current;
    if (!canvas) {
      notificar.error('No se pudo generar la imagen PNG del código QR.');
      return;
    }

    const dataUrl = canvas.toDataURL('image/png');
    const enlace = document.createElement('a');
    enlace.href = dataUrl;
    enlace.download = nombreArchivoQr(nombreParqueadero);
    enlace.click();
    notificar.exito('Código QR descargado en formato PNG.');
  }

  function manejarImprimir() {
    window.print();
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-[minmax(0,360px)_1fr]">
      {/* Vista previa e impresión limpia del QR */}
      <section
        id="zona-impresion-qr"
        aria-label="Vista previa del código QR de entrada"
        className="flex flex-col items-center rounded-2xl border border-neutro-300 bg-white p-6 text-center shadow-xs"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-neutro-100 px-3 py-1 text-xs font-medium text-neutro-900 print:bg-transparent print:text-base print:font-semibold">
          <QrCode className="h-3.5 w-3.5 text-marca-primario print:hidden" />
          {nombreParqueadero}
        </span>

        <div className="my-6 rounded-2xl border border-neutro-300 bg-white p-4 print:border-none print:p-2">
          <QRCodeCanvas
            value={urlDestino}
            size={220}
            level="M"
            marginSize={2}
            bgColor="#FFFFFF"
            fgColor="#1E1B3A"
          />
        </div>

        {/* Canvas oculto en alta resolución (1024px) y margen blanco para descarga PNG */}
        <QRCodeCanvas
          ref={canvasExportRef}
          value={urlDestino}
          size={1024}
          level="M"
          marginSize={4}
          bgColor="#FFFFFF"
          fgColor="#1E1B3A"
          className="hidden"
          aria-hidden="true"
        />

        <h2 className="text-lg font-bold text-neutro-900 print:text-xl">
          Escanea para abrir ParkTuluá
        </h2>
        <p className="mt-1 break-all text-xs text-neutro-600 print:hidden">{urlDestino}</p>
      </section>

      {/* Instrucciones y botones de acción */}
      <section
        aria-label="Instrucciones y acciones del QR de entrada"
        className="flex flex-col justify-between rounded-2xl border border-neutro-300 bg-white p-6 shadow-xs print:hidden"
      >
        <div>
          <h3 className="text-base font-semibold text-neutro-900">¿Cómo usar este código QR?</h3>
          <p className="mt-1 text-sm text-neutro-600">
            Este código facilita el acceso rápido de tus clientes a ParkTuluá desde su celular. No
            reemplaza el QR de reserva ni el código de retiro.
          </p>

          <ol className="mt-6 space-y-4">
            {PASOS_USO.map((paso) => (
              <li key={paso.numero} className="flex items-start gap-3.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutro-100 text-xs font-bold text-marca-primario">
                  {paso.numero}
                </span>
                <div>
                  <p className="text-sm font-semibold text-neutro-900">{paso.titulo}</p>
                  <p className="mt-0.5 text-sm text-neutro-600">{paso.descripcion}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-borde-suave pt-5">
          <button
            type="button"
            onClick={manejarDescargarPng}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-marca-primario px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-marca-primario-oscuro"
          >
            <Download className="h-4 w-4" />
            Descargar PNG
          </button>

          <button
            type="button"
            onClick={manejarImprimir}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-neutro-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutro-900 transition hover:bg-neutro-100"
          >
            <Printer className="h-4 w-4" />
            Imprimir
          </button>
        </div>
      </section>
    </div>
  );
}
