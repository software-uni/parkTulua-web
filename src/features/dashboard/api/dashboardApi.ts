import { supabase } from '../../../core/supabase/supabaseClient';
import { inicioDelDia } from '../../../core/lib/formatear';
import { calcularOcupacion } from './calcularOcupacion';
import type {
    EstadoPago,
    EstadoReservaHoy,
    Ingresos,
    PagoReciente,
    ReservaHoy,
    ResumenOcupacion,
} from '../types/dashboard.types';

export class DashboardApiError extends Error {
    constructor(message: string, options?: { cause?: unknown }) {
        super(message, options);
        this.name = 'DashboardApiError';
    }
}

function fallo(error: { message: string }, mensaje: string): DashboardApiError {
    return new DashboardApiError(mensaje, { cause: error });
}

/** Ocupación, cupos y reservas activas del parqueadero. */
export async function obtenerResumenOcupacion(parqueaderoId: string): Promise<ResumenOcupacion> {
    const [tipos, estancias, reservas] = await Promise.all([
        supabase
            .from('parqueadero_tipo_vehiculo')
            .select('tipo_vehiculo_id, capacidad, tipo_vehiculo ( nombre )')
            .eq('parqueadero_id', parqueaderoId)
            .eq('activo', true),
        supabase
            .from('estancia')
            .select('id, vehiculo ( tipo_vehiculo_id )')
            .eq('parqueadero_id', parqueaderoId)
            .eq('estado', 'en_curso'),
        supabase
            .from('reserva')
            .select('id, vehiculo ( tipo_vehiculo_id )')
            .eq('parqueadero_id', parqueaderoId)
            .in('estado', ['pendiente', 'confirmada']),
    ]);

    const mensaje = 'No pudimos cargar la ocupación del parqueadero.';
    if (tipos.error) throw fallo(tipos.error, mensaje);
    if (estancias.error) throw fallo(estancias.error, mensaje);
    if (reservas.error) throw fallo(reservas.error, mensaje);

    const idsDeTipo = (filas: { vehiculo: { tipo_vehiculo_id: string } | null }[]) =>
        filas.flatMap((fila) => (fila.vehiculo ? [fila.vehiculo.tipo_vehiculo_id] : []));

    const ocupacion = calcularOcupacion({
        tipos: tipos.data.map((fila) => ({
            tipoId: fila.tipo_vehiculo_id,
            nombre: fila.tipo_vehiculo?.nombre ?? 'Vehículo',
            capacidad: fila.capacidad,
        })),
        estanciasEnCurso: idsDeTipo(estancias.data),
        reservasPorLlegar: idsDeTipo(reservas.data),
    });

    return {
        ocupacion,
        reservas: { porLlegar: reservas.data.length, dentro: estancias.data.length },
    };
}

/** Pagos aprobados de hoy y de ayer, sumados (para el total y la comparación). */
export async function obtenerIngresos(parqueaderoId: string): Promise<Ingresos> {
    const inicioAyer = inicioDelDia(-1);
    const inicioHoy = inicioDelDia(0);
    const inicioManana = inicioDelDia(1);

    const { data, error } = await supabase
        .from('pago')
        .select('monto, created_at')
        .eq('parqueadero_id', parqueaderoId)
        .eq('estado', 'aprobado')
        .gte('created_at', inicioAyer.toISOString())
        .lt('created_at', inicioManana.toISOString());

    if (error) throw fallo(error, 'No pudimos cargar los ingresos del día.');

    let hoy = 0;
    let ayer = 0;
    const ahora = new Date();
    const ingresosPorHora = new Map<number, number>();
    for (const pago of data) {
        const fecha = new Date(pago.created_at);
        const monto = Number(pago.monto);
        if (fecha >= inicioHoy) {
            hoy += monto;
            if (fecha <= ahora) {
                const hora = fecha.getHours();
                ingresosPorHora.set(hora, (ingresosPorHora.get(hora) ?? 0) + monto);
            }
        } else {
            ayer += monto;
        }
    }

    const horasConIngresos = [...ingresosPorHora.keys()];
    const horaInicial = horasConIngresos.length > 0 ? Math.min(6, ...horasConIngresos) : 6;
    const serieIngresosHoy =
        horasConIngresos.length === 0
            ? [0, 0]
            : Array.from(
                  { length: ahora.getHours() - horaInicial + 1 },
                  (_, indice) => ingresosPorHora.get(horaInicial + indice) ?? 0,
              );

    return { hoy, ayer, serieIngresosHoy };
}

function estadoDeReserva(estado: string, estaDentro: boolean): EstadoReservaHoy {
    switch (estado) {
        case 'pendiente':
        case 'confirmada':
            return 'por-llegar';
        case 'utilizada':
            return estaDentro ? 'dentro' : 'finalizada';
        case 'cancelada':
            return 'cancelada';
        default:
            return 'vencida';
    }
}

/** Reservas creadas hoy, de la más antigua a la más nueva. */
export async function listarReservasHoy(parqueaderoId: string): Promise<ReservaHoy[]> {
    const [reservas, estancias] = await Promise.all([
        supabase
            .from('reserva')
            .select('id, estado, created_at, vehiculo ( placa, tipo_vehiculo ( nombre ) )')
            .eq('parqueadero_id', parqueaderoId)
            .gte('created_at', inicioDelDia(0).toISOString())
            .lt('created_at', inicioDelDia(1).toISOString())
            .order('created_at', { ascending: true }),
        supabase
            .from('estancia')
            .select('id, reserva_id')
            .eq('parqueadero_id', parqueaderoId)
            .eq('estado', 'en_curso')
            .not('reserva_id', 'is', null),
    ]);

    const mensaje = 'No pudimos cargar las reservas de hoy.';
    if (reservas.error) throw fallo(reservas.error, mensaje);
    if (estancias.error) throw fallo(estancias.error, mensaje);

    const estanciaPorReserva = new Map<string, string>();
    for (const estancia of estancias.data) {
        if (estancia.reserva_id) estanciaPorReserva.set(estancia.reserva_id, estancia.id);
    }

    return reservas.data.map((fila) => ({
        id: fila.id,
        estanciaId: estanciaPorReserva.get(fila.id) ?? null,
        hora: fila.created_at,
        placa: fila.vehiculo?.placa ?? null,
        tipo: fila.vehiculo?.tipo_vehiculo?.nombre ?? 'Vehículo',
        estado: estadoDeReserva(fila.estado, estanciaPorReserva.has(fila.id)),
    }));
}

const ESTADOS_PAGO: readonly string[] = ['pendiente', 'aprobado', 'rechazado'];

/** Los últimos pagos del parqueadero, del más reciente al más antiguo. */
export async function listarPagosRecientes(
    parqueaderoId: string,
    limite = 5,
): Promise<PagoReciente[]> {
    const { data, error } = await supabase
        .from('pago')
        .select(
            `id, estado, monto, created_at, referencia_externa, proveedor, medio_marca, medio_ultimos4,
       reserva:reserva!pago_reserva_coherente ( vehiculo ( placa ) ),
       estancia:estancia!pago_estancia_coherente ( vehiculo ( placa ) )`,
        )
        .eq('parqueadero_id', parqueaderoId)
        .order('created_at', { ascending: false })
        .limit(limite);

    if (error) throw fallo(error, 'No pudimos cargar los pagos recientes.');

    return data.map((fila) => ({
        id: fila.id,
        placa: fila.reserva?.vehiculo?.placa ?? fila.estancia?.vehiculo?.placa ?? null,
        referencia: fila.referencia_externa,
        fecha: fila.created_at,
        estado: (ESTADOS_PAGO.includes(fila.estado) ? fila.estado : 'pendiente') as EstadoPago,
        monto: Number(fila.monto),
        proveedor: fila.proveedor,
        medioMarca: fila.medio_marca,
        medioUltimos4: fila.medio_ultimos4,
    }));
}