import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../auth';
import { mensajeDeError } from '../../../core/lib/mensajeDeError';
import { notificar } from '../../../core/notificaciones/notificar';
import { nivelEstadoParqueadero } from '../api/calcularOcupacion';
import { ConsultaEstado } from '../components/ConsultaEstado';
import { Tarjeta } from '../components/EstadoSeccion';
import { EstadoParqueaderoChip } from '../components/EstadoParqueaderoChip';
import { PagosRecientesLista } from '../components/PagosRecientesLista';
import { ReservasHoyTabla } from '../components/ReservasHoyTabla';
import { TarjetaIngresos } from '../components/TarjetaIngresos';
import { TarjetaOcupacion } from '../components/TarjetaOcupacion';
import { TarjetaReservasActivas } from '../components/TarjetaReservasActivas';
import { TarjetaVerificarRetiro } from '../components/TarjetaVerificarRetiro';
import { useConfirmarSalida } from '../../retiro/hooks/useRetiro';
import { LONGITUD_CODIGO, mensajeDeRechazo } from '../../retiro/lib/mensajesRetiro';
import {
    useIngresos,
    usePagosRecientes,
    useReservasHoy,
    useResumenOcupacion,
} from '../hooks/useDashboard';
import type { ReservaHoy } from '../types/dashboard.types';

export function DashboardPage() {
    const { access } = useAuth();
    // `access` siempre existe dentro del panel (RequireStaff); el valor vacío solo satisface a TypeScript.
    const parqueaderoId = access?.activa.parqueaderoId ?? '';
    const nombre = access?.activa.parqueaderoNombre ?? '';

    const ocupacion = useResumenOcupacion(parqueaderoId);
    const ingresos = useIngresos(parqueaderoId);
    const reservasHoy = useReservasHoy(parqueaderoId);
    const pagos = usePagosRecientes(parqueaderoId);
    const [reservaSeleccionadaId, setReservaSeleccionadaId] = useState<string | null | undefined>(
        undefined,
    );
    const [codigoRetiro, setCodigoRetiro] = useState('');
    const [focoToken, setFocoToken] = useState(0);
    const [errorRetiro, setErrorRetiro] = useState<string | null>(null);
    const confirmarSalida = useConfirmarSalida();
    const listaReservas = reservasHoy.data ?? [];
    const reservaSeleccionada =
        reservaSeleccionadaId === undefined
            ? listaReservas.find((reserva) => reserva.estado === 'dentro') ?? null
            : reservaSeleccionadaId === null
              ? null
              : listaReservas.find(
                    (reserva) =>
                        reserva.id === reservaSeleccionadaId && reserva.estado === 'dentro',
                ) ?? null;

    function seleccionarRetiro(reserva: ReservaHoy) {
        if (!reserva.estanciaId) {
            notificar.error('No pudimos encontrar la estancia activa de este vehículo.');
            return;
        }
        setReservaSeleccionadaId(reserva.id);
        setCodigoRetiro('');
        setErrorRetiro(null);
        confirmarSalida.reset();
        setFocoToken((actual) => actual + 1);
    }

    function enviarCodigoRetiro(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (!reservaSeleccionada?.estanciaId || codigoRetiro.length !== LONGITUD_CODIGO) return;

        confirmarSalida.mutate(
            { estanciaId: reservaSeleccionada.estanciaId, codigo: codigoRetiro },
            {
                onSuccess: (resultado) => {
                    setCodigoRetiro('');
                    if (resultado.ok) {
                        notificar.exito(
                            `Salida confirmada para ${reservaSeleccionada.placa ?? 'el vehículo'}.`,
                        );
                        setReservaSeleccionadaId(null);
                        setErrorRetiro(null);
                    } else {
                        const mensaje = mensajeDeRechazo(resultado);
                        setErrorRetiro(mensaje);
                        notificar.error(mensaje);
                    }
                },
                onError: (error) => {
                    const mensaje = mensajeDeError(error, 'No pudimos confirmar la salida.');
                    setErrorRetiro(mensaje);
                    notificar.error(mensaje);
                },
            },
        );
    }

    return (
        <section className="flex w-full flex-col gap-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex-1">
                    <h1 className="text-2xl font-semibold leading-8 text-neutro-900">Dashboard</h1>
                    <p className="mt-1 text-sm text-neutro-600">{nombre}</p>
                </div>
                {ocupacion.data && (
                    <EstadoParqueaderoChip nivel={nivelEstadoParqueadero(ocupacion.data.ocupacion)} />
                )}
            </header>

            <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[440px_minmax(0,1fr)_minmax(0,1fr)]">
                <Tarjeta compacta>
                    <ConsultaEstado consulta={ocupacion} tituloError="No pudimos cargar la ocupación">
                        {({ ocupacion: datos }) => <TarjetaOcupacion ocupacion={datos} />}
                    </ConsultaEstado>
                </Tarjeta>
                <Tarjeta compacta>
                    <ConsultaEstado consulta={ocupacion} tituloError="No pudimos cargar las reservas activas">
                        {({ reservas }) => <TarjetaReservasActivas reservas={reservas} />}
                    </ConsultaEstado>
                </Tarjeta>
                <Tarjeta compacta>
                    <ConsultaEstado consulta={ingresos} tituloError="No pudimos cargar los ingresos">
                        {(datos) => <TarjetaIngresos ingresos={datos} />}
                    </ConsultaEstado>
                </Tarjeta>
            </div>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                <Tarjeta>
                    <h2 className="mb-2 text-lg font-semibold text-neutro-900">Reservas de hoy</h2>
                    <ConsultaEstado
                        consulta={reservasHoy}
                        tituloError="No pudimos cargar las reservas de hoy"
                        vacio={{
                            cuando: (lista) => lista.length === 0,
                            titulo: 'Aún no hay reservas para hoy',
                            descripcion: 'Cuando un conductor reserve, aparecerá aquí.',
                        }}
                    >
                        {(lista) => (
                            <ReservasHoyTabla
                                reservas={lista}
                                reservaSeleccionadaId={reservaSeleccionada?.id ?? null}
                                onSeleccionarRetiro={seleccionarRetiro}
                            />
                        )}
                    </ConsultaEstado>
                </Tarjeta>
                <div className="grid gap-4">
                    <Tarjeta>
                        <TarjetaVerificarRetiro
                            reserva={reservaSeleccionada}
                            codigo={codigoRetiro}
                            focoToken={focoToken}
                            error={errorRetiro}
                            confirmando={confirmarSalida.isPending}
                            onCambiarCodigo={(codigo) => {
                                setCodigoRetiro(codigo);
                                setErrorRetiro(null);
                            }}
                            onSubmit={enviarCodigoRetiro}
                        />
                    </Tarjeta>
                </div>
            </div>

            <Tarjeta>
                <div className="mb-2 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-neutro-900">Pagos recientes</h2>
                    <Link
                        to="/pagos"
                        className="rounded-btn text-sm font-semibold text-marca-primario hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-primario motion-reduce:transition-none"
                    >
                        Ver todos
                    </Link>
                </div>
                <ConsultaEstado
                    consulta={pagos}
                    tituloError="No pudimos cargar los pagos recientes"
                    vacio={{
                        cuando: (lista) => lista.length === 0,
                        titulo: 'Todavía no hay pagos registrados',
                    }}
                >
                    {(lista) => <PagosRecientesLista pagos={lista} />}
                </ConsultaEstado>
            </Tarjeta>
        </section>
    );
}