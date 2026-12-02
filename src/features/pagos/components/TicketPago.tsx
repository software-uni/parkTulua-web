import { FileText } from 'lucide-react';
import { formatearDuracion, formatearHora, formatearPesos } from '../../../core/lib/formatear';
import { formatearPlaca } from '../lib/formatearPlaca';
import { EstadoPagoChip } from './EstadoPagoChip';
import type { PagoTicket } from '../types/pago.types';

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
    return (
        <div className="flex flex-col">
            <span className="text-[11px] text-neutro-600">{etiqueta}</span>
            <span className="text-[13px] font-semibold text-neutro-900">{valor}</span>
        </div>
    );
}

export function TicketPago({ pago, onVerComprobante }: { pago: PagoTicket; onVerComprobante: (pago: PagoTicket) => void }) {
    return (
        <article className="flex flex-col gap-4 rounded-card border border-neutro-300 bg-neutro-0 p-5 shadow-card">
            <header className="flex items-start justify-between gap-3">
                <div>
                    <p className="inline-block rounded-[8px] border border-marca-primario px-2.5 py-1 text-base font-bold tracking-wide text-neutro-900">
                        {formatearPlaca(pago.placa)}
                    </p>
                    <p className="mt-1 text-xs text-neutro-600">{pago.tipoVehiculo}</p>
                </div>
                <EstadoPagoChip estado={pago.estado} />
            </header>

            {pago.cliente ? (
                <p className="text-sm font-medium text-neutro-900">{pago.cliente}</p>
            ) : pago.esInvitado ? (
                <p className="text-sm font-medium text-neutro-600">Invitado</p>
            ) : null}

            <div className="grid grid-cols-3 gap-2">
                <Dato etiqueta="Entrada" valor={pago.entrada ? formatearHora(pago.entrada) : '—'} />
                <Dato etiqueta="Salida" valor={pago.salida ? formatearHora(pago.salida) : '—'} />
                <Dato
                    etiqueta="Duración"
                    valor={pago.duracionMin !== null ? formatearDuracion(pago.duracionMin) : pago.entrada ? 'En curso' : '—'}
                />
            </div>

            <div className="flex items-end justify-between gap-3 border-t border-dashed border-neutro-300 pt-4">
                <p className="min-w-0 text-xs text-neutro-600">
                    Método de pago
                    <span className="block truncate font-medium text-neutro-900">{pago.metodoPago}</span>
                </p>
                <p className="text-right">
                    <span className="block text-[11px] text-neutro-600">Total</span>
                    <span className="text-xl font-bold text-neutro-900">{formatearPesos(pago.monto)}</span>
                </p>
            </div>

            <button
                type="button"
                onClick={() => onVerComprobante(pago)}
                className="inline-flex items-center justify-center gap-2 rounded-btn bg-marca-claro px-4 py-2.5 text-sm font-semibold text-marca-primario transition-colors hover:bg-marca-claro/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-primario"
            >
                <FileText aria-hidden="true" className="size-4" />
                Ver comprobante
            </button>
        </article>
    );
}