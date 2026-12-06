import { cn } from '../../../core/lib/cn';
import { formatearFechaHoraCorta, formatearPesos } from '../../../core/lib/formatear';
import { ETIQUETA_ESTADO_PAGO, type EstadoPago, type PagoReciente } from '../types/dashboard.types';

const ESTILO_ESTADO: Record<EstadoPago, string> = {
    aprobado: 'bg-estado-disponible-bg text-estado-disponible-texto',
    pendiente: 'bg-estado-poca-bg text-estado-poca-texto',
    rechazado: 'bg-estado-lleno-bg text-estado-lleno-texto',
};

export function PagosRecientesLista({ pagos }: { pagos: PagoReciente[] }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left">
                <thead>
                    <tr className="text-[13px] font-medium text-neutro-600">
                        <th scope="col" className="w-[150px] py-2">Placa</th>
                        <th scope="col" className="w-[300px] py-2">Método</th>
                        <th scope="col" className="w-[220px] py-2">Fecha</th>
                        <th scope="col" className="w-[120px] py-2">Estado</th>
                        <th scope="col" className="py-2 text-right">Monto</th>
                    </tr>
                </thead>
                <tbody>
                    {pagos.map((pago) => {
                        const proveedor = pago.proveedor.trim();
                        const etiquetaProveedor = proveedor
                            ? `${proveedor.charAt(0).toUpperCase()}${proveedor.slice(1).toLowerCase()}`
                            : 'No disponible';
                        const marca = pago.medioMarca?.trim() ?? '';
                        const ultimos4 = pago.medioUltimos4?.trim() ?? '';
                        const metodo =
                            marca && ultimos4
                                ? `${etiquetaProveedor} · ${marca.charAt(0).toUpperCase()}${marca.slice(1).toLowerCase()} •••• ${ultimos4}`
                                : etiquetaProveedor;

                        return (
                            <tr key={pago.id} className="h-[52px] border-b border-borde-suave">
                                <td className="py-2 text-[15px] font-semibold text-neutro-900">
                                    {pago.placa ?? '—'}
                                </td>
                                <td className="py-2 text-sm text-neutro-600">{metodo}</td>
                                <td className="py-2 text-sm text-neutro-600">
                                    {formatearFechaHoraCorta(pago.fecha)}
                                </td>
                                <td className="py-2">
                                    <span
                                        className={cn(
                                            'inline-flex rounded-chip px-2.5 py-1 text-xs font-semibold',
                                            ESTILO_ESTADO[pago.estado],
                                        )}
                                    >
                                        {ETIQUETA_ESTADO_PAGO[pago.estado]}
                                    </span>
                                </td>
                                <td className="py-2 text-right text-[15px] font-bold text-neutro-900">
                                    {formatearPesos(pago.monto)}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}