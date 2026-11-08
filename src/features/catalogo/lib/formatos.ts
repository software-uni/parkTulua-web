const NUMERO = new Intl.NumberFormat('es-CO', {
  maximumFractionDigits: 0,
  useGrouping: 'always', // sin esto, 1500 saldría sin punto
});

/** Pesos colombianos con el formato del diseño: $15.000. */
export function formatearPrecio(pesos: number): string {
  return `$${NUMERO.format(pesos)}`;
}

/** Duración estimada en minutos; «—» si el servicio no la tiene. */
export function formatearDuracion(minutos: number | null): string {
  if (minutos === null) return '—';
  if (minutos < 60) return `${minutos} min`;
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return resto === 0 ? `${horas} h` : `${horas} h ${resto} min`;
}
