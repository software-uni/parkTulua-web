import { supabase } from '../../../core/supabase/supabaseClient';
import { inicioDelDia } from '../../../core/lib/formatear';
import { etiquetaMetodoPago } from '../lib/metodoPago';
import { calcularIndicadores } from './filtrarPagos';
import type { EstadoPago, IndicadoresDelDia, PagoTicket } from '../types/pago.types';

export class PagosApiError extends Error {
    constructor(message: string, options?: { cause?: unknown }) {
        super(message, options);
        this.name = 'PagosApiError';
    }
}

const ESTADOS_PAGO: readonly string[] = ['pendiente', 'aprobado', 'rechazado'];

function minutosEntre(inicio: string, fin: string): number {
    return Math.max(0, Math.round((new Date(fin).getTime() - new Date(inicio).getTime()) / 60000));
}

export async function listarPagos(parqueaderoId: string, limite = 100): Promise<PagoTicket[]> {
    const [pagos, tarifas] = await Promise.all([
        supabase
            .from('pago')
            .select(
                `id, estado, monto, created_at, referencia_externa, proveedor, medio_marca, medio_ultimos4,
         reserva:reserva!pago_reserva_coherente (
           usuario_id,
           vehiculo ( placa, tipo_vehiculo_id, tipo_vehiculo ( nombre ) ),
           cliente:usuario!reserva_usuario_id_fkey ( nombre_completo )
         ),
         estancia:estancia!pago_estancia_coherente (
           usuario_id, hora_entrada, hora_salida,
           vehiculo ( placa, tipo_vehiculo_id, tipo_vehiculo ( nombre ) ),
           cliente:usuario!estancia_usuario_id_fkey ( nombre_completo )
         )`,
            )
            .eq('parqueadero_id', parqueaderoId)
            .order('created_at', { ascending: false })
            .limit(limite),
        supabase
            .from('parqueadero_tipo_vehiculo')
            .select('tipo_vehiculo_id, tarifa_hora')
            .eq('parqueadero_id', parqueaderoId),
    ]);

    if (pagos.error) throw new PagosApiError('No pudimos cargar los pagos.', { cause: pagos.error });
    if (tarifas.error) throw new PagosApiError('No pudimos cargar los pagos.', { cause: tarifas.error });

    const tarifaPorTipo = new Map(tarifas.data.map((fila) => [fila.tipo_vehiculo_id, fila.tarifa_hora]));

    return pagos.data.map((fila) => {
        const origen = fila.estancia ?? fila.reserva;
        const vehiculo = origen?.vehiculo ?? null;
        const entrada = fila.estancia?.hora_entrada ?? null;
        const salida = fila.estancia?.hora_salida ?? null;
        const nombreCliente = origen?.cliente?.nombre_completo?.trim() || null;

        return {
            id: fila.id,
            referencia: fila.referencia_externa,
            estado: (ESTADOS_PAGO.includes(fila.estado) ? fila.estado : 'pendiente') as EstadoPago,
            monto: Number(fila.monto),
            fecha: fila.created_at,
            placa: vehiculo?.placa ?? null,
            tipoVehiculo: vehiculo?.tipo_vehiculo?.nombre ?? 'Vehículo',
            cliente: nombreCliente,
            esInvitado: origen ? !origen.usuario_id : false,
            proveedor: fila.proveedor,
            metodoPago: etiquetaMetodoPago({
                proveedor: fila.proveedor,
                marca: fila.medio_marca,
                ultimos4: fila.medio_ultimos4,
            }),
            entrada,
            salida,
            duracionMin: entrada && salida ? minutosEntre(entrada, salida) : null,
            tarifaHora: vehiculo ? (tarifaPorTipo.get(vehiculo.tipo_vehiculo_id) ?? null) : null,
        };
    });
}

export async function obtenerIndicadoresDelDia(parqueaderoId: string): Promise<IndicadoresDelDia> {
    const { data, error } = await supabase
        .from('pago')
        .select('estado, monto')
        .eq('parqueadero_id', parqueaderoId)
        .gte('created_at', inicioDelDia(0).toISOString())
        .lt('created_at', inicioDelDia(1).toISOString());

    if (error) throw new PagosApiError('No pudimos cargar los indicadores del día.', { cause: error });
    return calcularIndicadores(data.map((fila) => ({ estado: fila.estado, monto: Number(fila.monto) })));
}