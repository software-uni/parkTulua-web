import type { PagoTicket } from '../types/pago.types';

export interface OpcionMetodoPago {
    valor: string;
    etiqueta: string;
}

const ETIQUETA_PROVEEDOR: Readonly<Record<string, string>> = {
    stripe: 'Tarjeta',
    efectivo: 'Efectivo',
};

function capitalizar(texto: string): string {
    const limpio = texto.trim().replace(/_/g, ' ');
    return limpio === '' ? '' : limpio.charAt(0).toUpperCase() + limpio.slice(1).toLowerCase();
}

/** «stripe» → «Tarjeta». Un proveedor que todavía no está en el mapa se muestra capitalizado. */
export function etiquetaProveedor(proveedor: string): string {
    const clave = proveedor.trim().toLowerCase();
    return ETIQUETA_PROVEEDOR[clave] ?? (capitalizar(clave) || 'No disponible');
}

/** «Visa •••• 4242». Si el pago no trae datos de tarjeta, muestra el proveedor («Efectivo», «Tarjeta»). */
export function etiquetaMetodoPago(datos: {
    proveedor: string;
    marca: string | null;
    ultimos4: string | null;
}): string {
    const marca = datos.marca?.trim() ?? '';
    const ultimos4 = datos.ultimos4?.trim() ?? '';
    if (ultimos4 !== '') return `${marca === '' ? 'Tarjeta' : capitalizar(marca)} •••• ${ultimos4}`;
    if (marca !== '') return capitalizar(marca);
    return etiquetaProveedor(datos.proveedor);
}

/** Opciones del filtro «Método»: los proveedores que realmente aparecen en los pagos cargados. */
export function opcionesMetodoPago(pagos: ReadonlyArray<Pick<PagoTicket, 'proveedor'>>): OpcionMetodoPago[] {
    const proveedores = [...new Set(pagos.map((pago) => pago.proveedor))];
    return proveedores
        .map((valor) => ({ valor, etiqueta: etiquetaProveedor(valor) }))
        .sort((a, b) => a.etiqueta.localeCompare(b.etiqueta, 'es'));
}