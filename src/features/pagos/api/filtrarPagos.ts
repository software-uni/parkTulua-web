import { inicioDelDia } from '../../../core/lib/formatear';
import type { FiltrosPagos, IndicadoresDelDia, PagoTicket } from '../types/pago.types';

function normalizar(texto: string): string {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function filtrarPagos(pagos: PagoTicket[], filtros: FiltrosPagos): PagoTicket[] {
    const busqueda = normalizar(filtros.texto);
    const desde =
        filtros.fecha === 'hoy'
            ? inicioDelDia(0)
            : filtros.fecha === 'ultimos-7-dias'
                ? inicioDelDia(-6)
                : null;

    return pagos.filter((pago) => {
        if (filtros.estado !== 'todos' && pago.estado !== filtros.estado) return false;
        if (filtros.metodo !== 'todos' && pago.proveedor !== filtros.metodo) return false;
        if (desde && new Date(pago.fecha) < desde) return false;
        if (busqueda === '') return true;
        return [pago.placa, pago.cliente, pago.referencia, pago.metodoPago, pago.esInvitado ? 'Invitado' : null].some(
            (campo) => campo !== null && normalizar(campo).includes(busqueda),
        );
    });
}

export function calcularIndicadores(
    filas: ReadonlyArray<{ estado: string; monto: number }>,
): IndicadoresDelDia {
    const aprobados = filas.filter((fila) => fila.estado === 'aprobado');
    const ingresos = aprobados.reduce((suma, fila) => suma + fila.monto, 0);
    return {
        ingresos,
        pagosRealizados: aprobados.length,
        pagosPendientes: filas.filter((fila) => fila.estado === 'pendiente').length,
        promedioPorEstadia: aprobados.length === 0 ? null : Math.round(ingresos / aprobados.length),
    };
}