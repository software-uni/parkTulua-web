import { Link } from 'react-router';
import { useAuth } from '../../auth';
import { nivelEstadoParqueadero } from '../api/calcularOcupacion';
import { ConsultaEstado } from '../components/ConsultaEstado';
import { Tarjeta } from '../components/EstadoSeccion';
import { EstadoParqueaderoChip } from '../components/EstadoParqueaderoChip';
import { PagosRecientesLista } from '../components/PagosRecientesLista';
import { ReservasHoyTabla } from '../components/ReservasHoyTabla';
import { TarjetaIngresos } from '../components/TarjetaIngresos';
import { TarjetaOcupacion } from '../components/TarjetaOcupacion';
import { TarjetaReservasActivas } from '../components/TarjetaReservasActivas';
import {
    useIngresos,
    usePagosRecientes,
    useReservasHoy,
    useResumenOcupacion,
} from '../hooks/useDashboard';

export function DashboardPage() {
    const { access } = useAuth();
    // `access` siempre existe dentro del panel (RequireStaff); el valor vacío solo satisface a TypeScript.
    const parqueaderoId = access?.activa.parqueaderoId ?? '';
    const nombre = access?.activa.parqueaderoNombre ?? '';

    const ocupacion = useResumenOcupacion(parqueaderoId);
    const ingresos = useIngresos(parqueaderoId);
    const reservasHoy = useReservasHoy(parqueaderoId);
    const pagos = usePagosRecientes(parqueaderoId);

    return (
        <section className="flex flex-col gap-6">
            <header className="flex flex-wrap items-center gap-4">
                <div className="flex-1">
                    <h1 className="text-2xl font-bold text-neutro-900">Dashboard</h1>
                    <p className="mt-1 text-sm text-neutro-600">{nombre}</p>
                </div>
                {ocupacion.data && (
                    <EstadoParqueaderoChip nivel={nivelEstadoParqueadero(ocupacion.data.ocupacion)} />
                )}
            </header>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <Tarjeta>
                    <ConsultaEstado consulta={ocupacion} tituloError="No pudimos cargar la ocupación">
                        {({ ocupacion: datos }) => <TarjetaOcupacion ocupacion={datos} />}
                    </ConsultaEstado>
                </Tarjeta>
                <Tarjeta>
                    <ConsultaEstado consulta={ocupacion} tituloError="No pudimos cargar las reservas activas">
                        {({ reservas }) => <TarjetaReservasActivas reservas={reservas} />}
                    </ConsultaEstado>
                </Tarjeta>
                <Tarjeta className="md:col-span-2 xl:col-span-1">
                    <ConsultaEstado consulta={ingresos} tituloError="No pudimos cargar los ingresos">
                        {(datos) => <TarjetaIngresos ingresos={datos} />}
                    </ConsultaEstado>
                </Tarjeta>
            </div>

            <Tarjeta>
                <h2 className="mb-2 text-base font-semibold text-neutro-900">Reservas de hoy</h2>
                <ConsultaEstado
                    consulta={reservasHoy}
                    tituloError="No pudimos cargar las reservas de hoy"
                    vacio={{
                        cuando: (lista) => lista.length === 0,
                        titulo: 'Aún no hay reservas para hoy',
                        descripcion: 'Cuando un conductor reserve, aparecerá aquí.',
                    }}
                >
                    {(lista) => <ReservasHoyTabla reservas={lista} />}
                </ConsultaEstado>
            </Tarjeta>

            <Tarjeta>
                <div className="mb-2 flex items-center justify-between">
                    <h2 className="text-base font-semibold text-neutro-900">Pagos recientes</h2>
                    <Link to="/pagos" className="text-sm font-semibold text-marca-primario hover:underline">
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