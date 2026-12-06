import { QrCode } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';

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

export function TarjetaQrEntrada({ nombreParqueadero, urlDestino }: TarjetaQrEntradaProps) {
  return (
    <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-[minmax(0,360px)_1fr]">
      {/* Vista previa del QR */}
      <section
        aria-label="Vista previa del código QR de entrada"
        className="flex flex-col items-center rounded-2xl border border-neutro-300 bg-white p-6 text-center shadow-xs"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-neutro-100 px-3 py-1 text-xs font-medium text-neutro-900">
          <QrCode className="h-3.5 w-3.5 text-marca-primario" />
          {nombreParqueadero}
        </span>

        <div className="my-6 rounded-2xl border border-neutro-300 bg-white p-4">
          <QRCodeCanvas
            value={urlDestino}
            size={220}
            level="M"
            marginSize={2}
            bgColor="#FFFFFF"
            fgColor="#1E1B3A"
          />
        </div>

        <h2 className="text-lg font-bold text-neutro-900">Escanea para abrir ParkTuluá</h2>
        <p className="mt-1 break-all text-xs text-neutro-600">{urlDestino}</p>
      </section>

      {/* Instrucciones de uso */}
      <section
        aria-label="Instrucciones de uso del QR de entrada"
        className="flex flex-col justify-between rounded-2xl border border-neutro-300 bg-white p-6 shadow-xs"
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
      </section>
    </div>
  );
}
