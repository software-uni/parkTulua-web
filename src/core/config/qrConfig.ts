export interface ConfiguracionQrEntrada {
  urlBase: string | null;
  errorConfiguracion: string | null;
}

export function obtenerConfiguracionQrEntrada(): ConfiguracionQrEntrada {
  const rawUrl = import.meta.env.VITE_PUBLIC_APP_URL?.trim();

  if (!rawUrl) {
    return {
      urlBase: null,
      errorConfiguracion:
        'No se ha configurado la URL publica de acceso (VITE_PUBLIC_APP_URL).',
    };
  }

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        urlBase: null,
        errorConfiguracion: 'La URL publica configurada debe iniciar con http:// o https://.',
      };
    }

    return {
      urlBase: parsed.toString().replace(/\/$/, ''),
      errorConfiguracion: null,
    };
  } catch {
    return {
      urlBase: null,
      errorConfiguracion: 'La variable VITE_PUBLIC_APP_URL no contiene una URL valida.',
    };
  }
}

export function construirUrlQrEntrada(
  urlBase: string,
  parqueaderoId?: string | null,
  incluirIdentificador = false,
): string {
  const url = new URL(urlBase);
  if (incluirIdentificador && parqueaderoId) {
    url.searchParams.set('parqueadero', parqueaderoId);
  }
  return url.toString();
}