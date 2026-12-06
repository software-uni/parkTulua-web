const PESOS = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
});
const HORA = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit', hour12: true });
const FECHA_HORA = new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
});
const FECHA_HORA_CORTA = new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
});

/** 486000 → «$ 486.000» */
export function formatearPesos(valor: number): string {
    return PESOS.format(valor);
}

/** ISO → «8:15 a. m.» */
export function formatearHora(iso: string): string {
    return HORA.format(new Date(iso));
}

/** ISO → «30 sept, 10:12 a. m.» */
export function formatearFechaHora(iso: string): string {
    return FECHA_HORA.format(new Date(iso));
}

/** ISO → «30 sep · 10:12 a. m.» */
export function formatearFechaHoraCorta(iso: string): string {
    const partes = FECHA_HORA_CORTA.formatToParts(new Date(iso));
    const valor = (tipo: Intl.DateTimeFormatPartTypes) =>
        partes.find((parte) => parte.type === tipo)?.value ?? '';
    const mes = valor('month') === 'sept' ? 'sep' : valor('month');

    return `${valor('day')} ${mes} · ${valor('hour')}:${valor('minute')} ${valor('dayPeriod')}`.replace(
        /\u202f/g,
        ' ',
    );
}

/** Inicio (00:00 local) del día que está `desfase` días de hoy: 0 = hoy, -1 = ayer, 1 = mañana. */
export function inicioDelDia(desfase = 0): Date {
    const fecha = new Date();
    fecha.setHours(0, 0, 0, 0);
    fecha.setDate(fecha.getDate() + desfase);
    return fecha;
}

const FECHA_LARGA = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });

/** ISO → «30 de septiembre de 2026» */
export function formatearFechaLarga(iso: string): string {
    return FECHA_LARGA.format(new Date(iso));
}

/** 180 → «3 h», 45 → «45 min», 135 → «2 h 15 min» */
export function formatearDuracion(minutos: number): string {
    const total = Math.max(0, Math.round(minutos));
    const horas = Math.floor(total / 60);
    const resto = total % 60;
    if (horas === 0) return `${resto} min`;
    return resto === 0 ? `${horas} h` : `${horas} h ${resto} min`;
}