import { useEffect, useRef } from 'react';
import { Printer, X } from 'lucide-react';
import {
    formatearDuracion,
    formatearFechaLarga,
    formatearHora,
    formatearPesos,
} from '../../../core/lib/formatear';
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

    useEffect(() => {
        const elemento = dialogo.current;
        if (!elemento) return;
        if (pago && !elemento.open) elemento.showModal();
        if (!pago && elemento.open) elemento.close();
    }, [pago]);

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
                <div className="comprobante-imprimible flex flex-col gap-4 p-6">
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
                        <div>
                            <h2 className="text-lg font-bold">Comprobante de pago</h2>
                            <p className="text-xs text-neutro-600">N.º {pago.referencia}</p>
                        </div>
                        <EstadoPagoChip estado={pago.estado} />
                    </div>

                    <div className="flex items-center gap-3">
                        <p className="rounded-[8px] border border-marca-primario px-3 py-1.5 text-lg font-bold tracking-wide">{pago.placa ?? 'Sin placa'}</p>
                        <p className="text-sm text-neutro-600">{pago.tipoVehiculo}</p>
                    </div>

                    <dl className="divide-y divide-neutro-300/70 border-y border-neutro-300/70 py-1">
                        <Fila etiqueta="Fecha" valor={formatearFechaLarga(pago.fecha)} />
                        {pago.cliente && <Fila etiqueta="Cliente" valor={pago.cliente} />}
                        {pago.entrada && <Fila etiqueta="Entrada" valor={formatearHora(pago.entrada)} />}
                        {pago.salida && <Fila etiqueta="Salida" valor={formatearHora(pago.salida)} />}
                        {pago.duracionMin !== null && <Fila etiqueta="Duración" valor={formatearDuracion(pago.duracionMin)} />}
                        {pago.tarifaHora !== null && <Fila etiqueta="Tarifa" valor={`${formatearPesos(pago.tarifaHora)} / hora`} />}
                    </dl>

                    <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">Total</span>
                        <span className="text-2xl font-bold">{formatearPesos(pago.monto)}</span>
                    </div>

                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="comprobante-sin-imprimir inline-flex items-center justify-center gap-2 rounded-[12px] bg-marca-primario px-5 py-3 text-[15px] font-semibold text-neutro-0 transition-colors hover:bg-marca-oscuro"
                    >
                        <Printer aria-hidden="true" className="size-4" />
                        Imprimir
                    </button>
                </div>
            )}
        </dialog>
    );
}