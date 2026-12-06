import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../auth';
import { describirError, notificar } from '../../../core/notificaciones';
import { filtrarPagos } from '../api/filtrarPagos';
import { BarraFiltrosPagos } from '../components/BarraFiltrosPagos';
import { ComprobanteModal } from '../components/ComprobanteModal';
import { IndicadoresPagos } from '../components/IndicadoresPagos';
import { TicketPago } from '../components/TicketPago';
import { useIndicadoresPagos, usePagos } from '../hooks/usePagos';
import { opcionesMetodoPago } from '../lib/metodoPago';
import { FILTROS_INICIALES, type FiltrosPagos, type PagoTicket } from '../types/pago.types';

const PAGINA = 12;

function Aviso({ titulo, descripcion, accion }: { titulo: string; descripcion?: string; accion?: { texto: string; onClick: () => void } }) {
    return (
        <div role="status" className="flex flex-col items-center gap-2 rounded-card border border-neutro-300 bg-neutro-0 px-6 py-12 text-center">
            <p className="font-semibold text-neutro-900">{titulo}</p>
            {descripcion && <p className="max-w-md text-sm text-neutro-600">{descripcion}</p>}
            {accion && (
                <button type="button" onClick={accion.onClick} className="mt-2 rounded-btn bg-marca-claro px-4 py-2 text-sm font-semibold text-marca-primario">
                    {accion.texto}
                </button>
            )}
        </div>
    );
}

export function PagosPage() {
    const { access } = useAuth();
    const parqueaderoId = access?.activa.parqueaderoId ?? '';
    const pagos = usePagos(parqueaderoId);
    const indicadores = useIndicadoresPagos(parqueaderoId);

    const [filtros, setFiltros] = useState<FiltrosPagos>(FILTROS_INICIALES);
    const [visibles, setVisibles] = useState(PAGINA);
    const [elegido, setElegido] = useState<PagoTicket | null>(null);

    const falloAlActualizar = pagos.isRefetchError;
    const { refetch } = pagos;
    useEffect(() => {
        if (!falloAlActualizar) return;
        notificar.error(describirError(null, 'No pudimos actualizar los pagos. Intenta nuevamente.'), {
            id: 'pagos-actualizar',
            accion: { etiqueta: 'Reintentar', alHacerClic: () => void refetch() },
        });
    }, [falloAlActualizar, refetch]);

    const filtrados = useMemo(() => filtrarPagos(pagos.data ?? [], filtros), [pagos.data, filtros]);
    const metodos = useMemo(() => opcionesMetodoPago(pagos.data ?? []), [pagos.data]);
    const hayFiltros =
        filtros.texto !== '' || filtros.estado !== 'todos' || filtros.fecha !== 'hoy' || filtros.metodo !== 'todos';

    function cambiarFiltros(nuevos: FiltrosPagos) {
        setFiltros(nuevos);
        setVisibles(PAGINA);
    }

    function contenido() {
        if (pagos.isPending) {
            return (
                <div role="status" aria-label="Cargando pagos" className="grid gap-4 md:grid-cols-2">
                    {[0, 1, 2, 3].map((n) => (
                        <div key={n} className="h-56 rounded-card border border-neutro-300 bg-neutro-100 motion-safe:animate-pulse" />
                    ))}
                </div>
            );
        }
        if (pagos.isError && !pagos.data) {
            return (
                <Aviso
                    titulo="No pudimos cargar los pagos"
                    descripcion={describirError(pagos.error, 'Intenta nuevamente.')}
                    accion={{ texto: 'Reintentar', onClick: () => void pagos.refetch() }}
                />
            );
        }
        if ((pagos.data ?? []).length === 0) {
            return <Aviso titulo="Todavía no hay pagos registrados" descripcion="Cuando un conductor pague, aparecerá aquí." />;
        }
        if (filtrados.length === 0) {
            return (
                <Aviso
                    titulo="No encontramos resultados para tu búsqueda"
                    descripcion="Revisa la placa o prueba con otros filtros."
                    accion={hayFiltros ? { texto: 'Limpiar filtros', onClick: () => cambiarFiltros(FILTROS_INICIALES) } : undefined}
                />
            );
        }
        return (
            <>
                <div className="grid gap-4 md:grid-cols-2">
                    {filtrados.slice(0, visibles).map((pago) => (
                        <TicketPago key={pago.id} pago={pago} onVerComprobante={setElegido} />
                    ))}
                </div>
                {filtrados.length > visibles && (
                    <button
                        type="button"
                        onClick={() => setVisibles((n) => n + PAGINA)}
                        className="mx-auto rounded-[12px] border-[1.5px] border-neutro-300 bg-neutro-0 px-5 py-2.5 text-sm font-semibold text-neutro-900 hover:bg-neutro-100"
                    >
                        Mostrar más
                    </button>
                )}
            </>
        );
    }

    return (
        <section className="flex flex-col gap-6">
            <header>
                <h1 className="text-2xl font-bold text-neutro-900">Pagos</h1>
                <p className="mt-1 text-sm text-neutro-600">Consulta y administra los pagos realizados en el parqueadero.</p>
            </header>

            {indicadores.data ? (
                <IndicadoresPagos indicadores={indicadores.data} />
            ) : indicadores.isError ? (
                <p role="alert" className="rounded-card bg-estado-lleno-bg px-4 py-3 text-sm text-estado-lleno-texto">
                    No pudimos cargar los indicadores del día.{' '}
                    <button type="button" onClick={() => void indicadores.refetch()} className="font-semibold underline">Reintentar</button>
                </p>
            ) : null}

            <BarraFiltrosPagos filtros={filtros} metodos={metodos} onChange={cambiarFiltros} />
            {contenido()}
            <ComprobanteModal pago={elegido} onCerrar={() => setElegido(null)} />
        </section>
    );
}