import { useEffect, useRef, useState } from 'react';
import { Download, Printer, X } from 'lucide-react';
import { toPng } from 'html-to-image';
import { QRCodeSVG } from 'qrcode.react';
import { notificar } from '../../../core/notificaciones';
import { formatearDuracion, formatearHora, formatearPesos } from '../../../core/lib/formatear';
import { formatearPlaca } from '../lib/formatearPlaca';
import { EstadoPagoChip } from './EstadoPagoChip';
import type { PagoTicket } from '../types/pago.types';

interface Props {
    pago: PagoTicket | null;
    onCerrar: () => void;
}

const ESTILO_IMPRESION = `@media print {
  body * { visibility: hidden; }
  .comprobante-imprimible, .comprobante-imprimible * { visibility: visible; }
  .comprobante-imprimible { position: fixed; inset: 0; margin: 0; box-shadow: none; }
  .comprobante-sin-imprimir { display: none !important; }
}`;

const FECHA_CORTA = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });

function Fila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
    return (
        <div className="flex items-center justify-between gap-4 py-1.5 text-sm">
            <dt className="text-neutro-600">{etiqueta}</dt>
            <dd className="text-right font-semibold text-neutro-900">{valor}</dd>
        </div>
    );
}

export function ComprobanteModal({ pago, onCerrar }: Props) {
    const dialogo = useRef<HTMLDialogElement>(null);
    const comprobante = useRef<HTMLDivElement>(null);
    const [descargando, setDescargando] = useState(false);

    useEffect(() => {
        const elemento = dialogo.current;
        if (!elemento) return;
        if (pago && !elemento.open) elemento.showModal();
        if (!pago && elemento.open) elemento.close();
    }, [pago]);

    async function descargar() {
        const nodo = comprobante.current;
        if (!nodo || !pago) return;
        setDescargando(true);
        try {
            const imagen = await toPng(nodo, {
                pixelRatio: 2,
                backgroundColor: '#ffffff',
                // Los botones y la «X» no van en la imagen.
                filter: (n) => !(n instanceof HTMLElement && n.classList.contains('comprobante-sin-imprimir')),
            });
            const enlace = document.createElement('a');
            enlace.href = imagen;
            enlace.download = `comprobante-${pago.referencia}.png`;
            enlace.click();
        } catch (error) {
            console.error('No se pudo generar la imagen del comprobante.', error);
            notificar.error('No pudimos descargar el comprobante. Intenta nuevamente.', { id: 'comprobante-descargar' });
        } finally {
            setDescargando(false);
        }
    }

    return (
        <dialog
            ref={dialogo}
            aria-label="Comprobante de pago"
            onClose={onCerrar}
            onClick={(e) => {
                if (e.target === dialogo.current) onCerrar();
            }}
            className="m-auto w-full max-w-[440px] rounded-[20px] bg-neutro-0 p-0 text-neutro-900 shadow-[0_16px_40px_rgba(30,27,58,0.25)] backdrop:bg-neutro-900/45"
        >
            <style>{ESTILO_IMPRESION}</style>
            {pago && (
                <div ref={comprobante} className="comprobante-imprimible flex flex-col gap-4 bg-neutro-0 p-6">
                    <header className="flex items-center justify-between">
                        <p className="flex items-center gap-2 text-sm font-semibold">
                            <span aria-hidden="true" className="grid size-7 place-items-center rounded-[8px] bg-marca-primario text-xs font-bold text-neutro-0">P</span>
                            Park Tuluá
                        </p>
                        <button
                            type="button"
                            onClick={onCerrar}
                            aria-label="Cerrar comprobante"
                            className="comprobante-sin-imprimir grid size-8 place-items-center rounded-chip bg-marca-claro text-marca-primario"
                        >
                            <X aria-hidden="true" className="size-4" />
                        </button>
                    </header>

                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <h2 className="text-lg font-bold">Comprobante de pago</h2>
                            <p className="truncate text-xs text-neutro-600">N.º {pago.referencia}</p>
                        </div>
                        <EstadoPagoChip estado={pago.estado} />
                    </div>

                    <div className="flex items-center gap-3">
                        <p className="rounded-[8px] border border-marca-primario px-3 py-1.5 text-lg font-bold tracking-wide">{formatearPlaca(pago.placa)}</p>
                        <p className="text-sm text-neutro-600">{pago.tipoVehiculo}</p>
                    </div>

                    <dl className="divide-y divide-neutro-300/70 border-y border-neutro-300/70 py-1">
                        <Fila etiqueta="Fecha" valor={FECHA_CORTA.format(new Date(pago.fecha))} />
                        {pago.cliente ? (
                            <Fila etiqueta="Cliente" valor={pago.cliente} />
                        ) : pago.esInvitado ? (
                            <Fila etiqueta="Cliente" valor="Invitado" />
                        ) : null}
                        <Fila etiqueta="Entrada" valor={pago.entrada ? formatearHora(pago.entrada) : '—'} />
                        <Fila etiqueta="Salida" valor={pago.salida ? formatearHora(pago.salida) : '—'} />
                        <Fila
                            etiqueta="Duración"
                            valor={pago.duracionMin !== null ? formatearDuracion(pago.duracionMin) : pago.entrada ? 'En curso' : '—'}
                        />
                        {pago.tarifaHora !== null && <Fila etiqueta="Tarifa" valor={`${formatearPesos(pago.tarifaHora)} / hora`} />}
                        <Fila etiqueta="Método de pago" valor={pago.metodoPago} />
                    </dl>

                    <div className="flex items-center justify-between border-b border-dashed border-neutro-300 pb-4">
                        <span className="text-sm font-semibold">Total</span>
                        <span className="text-2xl font-bold">{formatearPesos(pago.monto)}</span>
                    </div>

                    <div className="flex flex-col items-center gap-2">
                        <div
                            role="img"
                            aria-label="Código QR de verificación del comprobante"
                            className="rounded-[12px] border border-neutro-300 bg-white p-2"
                        >
                            <QRCodeSVG value={`parktulua:pago:${pago.id}`} size={112} level="M" bgColor="#ffffff" fgColor="#1e1b3a" />
                        </div>
                        <p className="text-[11px] text-neutro-600">Código de verificación del comprobante</p>
                    </div>

                    <div className="comprobante-sin-imprimir grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={() => void descargar()}
                            disabled={descargando}
                            className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-marca-primario px-4 py-3 text-[15px] font-semibold text-neutro-0 transition-colors hover:bg-marca-oscuro disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Download aria-hidden="true" className="size-4" />
                            {descargando ? 'Descargando…' : 'Descargar'}
                        </button>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center justify-center gap-2 rounded-[12px] border-[1.5px] border-neutro-300 bg-neutro-0 px-4 py-3 text-[15px] font-semibold text-neutro-900 transition-colors hover:bg-neutro-100"
                        >
                            <Printer aria-hidden="true" className="size-4" />
                            Imprimir
                        </button>
                    </div>
                </div>
            )}
        </dialog>
    );
}