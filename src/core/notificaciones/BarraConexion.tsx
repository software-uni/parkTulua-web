import { useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, WifiOff } from 'lucide-react';
import { cn } from '../lib/cn';
import { MENSAJES } from './mensajes';
import { useConexion } from './useConexion';

/** Barra sobre el contenido cuando se pierde internet. Sin conexión es roja; al volver, verde 3 segundos. */
export function BarraConexion() {
    const estado = useConexion();
    const queryClient = useQueryClient();

    if (estado === 'en-linea') return null;
    const sinConexion = estado === 'sin-conexion';

    return (
        <div
            role={sinConexion ? 'alert' : 'status'}
            className={cn(
                'mb-4 flex items-center gap-3 rounded-[10px] px-4 py-3 text-sm font-medium',
                sinConexion
                    ? 'bg-estado-lleno-bg text-estado-lleno-texto'
                    : 'bg-estado-disponible-bg text-estado-disponible-texto',
            )}
        >
            {sinConexion ? (
                <WifiOff aria-hidden="true" className="size-5 shrink-0 text-estado-lleno" />
            ) : (
                <CheckCircle2 aria-hidden="true" className="size-5 shrink-0 text-estado-disponible" />
            )}
            <span className="flex-1">{sinConexion ? MENSAJES.sinConexion : MENSAJES.conexionRestablecida}</span>
            {sinConexion && (
                <button
                    type="button"
                    onClick={() => void queryClient.invalidateQueries()}
                    className="font-semibold underline underline-offset-2"
                >
                    Reintentar
                </button>
            )}
        </div>
    );
}