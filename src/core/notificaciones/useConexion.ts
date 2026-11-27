import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

export type EstadoConexion = 'en-linea' | 'sin-conexion' | 'restablecida';

const AVISO_RESTABLECIDA_MS = 3000;

function suscribir(avisar: () => void) {
    window.addEventListener('online', avisar);
    window.addEventListener('offline', avisar);
    return () => {
        window.removeEventListener('online', avisar);
        window.removeEventListener('offline', avisar);
    };
}

/** Dice si hay internet: en línea, sin conexión, o «restablecida» durante 3 segundos tras volver. */
export function useConexion(): EstadoConexion {
    const enLinea = useSyncExternalStore(suscribir, () => navigator.onLine, () => true);
    const [restablecidaVisible, setRestablecidaVisible] = useState(false);
    const estuvoSinConexion = useRef(false);

    useEffect(() => {
        if (!enLinea) {
            estuvoSinConexion.current = true;
            return;
        }
        if (!estuvoSinConexion.current) return;
        estuvoSinConexion.current = false;

        const mostrar = setTimeout(() => setRestablecidaVisible(true), 0);
        const ocultar = setTimeout(() => setRestablecidaVisible(false), AVISO_RESTABLECIDA_MS);
        return () => {
            clearTimeout(mostrar);
            clearTimeout(ocultar);
        };
    }, [enLinea]);

    if (!enLinea) return 'sin-conexion';
    return restablecidaVisible ? 'restablecida' : 'en-linea';
}