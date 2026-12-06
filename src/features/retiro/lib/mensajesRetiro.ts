import type { ResultadoRetiro } from '../types/retiro.types';

export const LONGITUD_CODIGO = 6;

/** Texto claro para el personal cuando el código no se acepta. */
export function mensajeDeRechazo(resultado: Extract<ResultadoRetiro, { ok: false }>): string {
  switch (resultado.motivo) {
    case 'formato_invalido':
      return `El código debe tener ${LONGITUD_CODIGO} dígitos.`;
    case 'codigo_incorrecto': {
      const restantes = resultado.intentosRestantes;
      return restantes === null
        ? 'El código no es correcto.'
        : `El código no es correcto. Te quedan ${restantes} ${restantes === 1 ? 'intento' : 'intentos'}.`;
    }
    case 'bloqueado':
      return `Demasiados intentos fallidos. Vuelve a intentarlo en ${resultado.reintentarEnMin ?? 15} min.`;
    case 'estancia_finalizada':
      return 'Este vehículo ya salió. El código ya fue usado.';
    case 'sin_codigo_activo':
      return 'Este vehículo no tiene un código de retiro activo.';
  }
}