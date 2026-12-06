import type { ReactNode } from 'react';
import { cn } from '../../../core/lib/cn';

interface Props {
    tipo: 'cargando' | 'error' | 'vacio';
    titulo: string;
    descripcion?: string;
    onReintentar?: () => void;
}

/** Estado de una sola tarjeta: el resto del panel sigue visible aunque esta sección falle. */
export function EstadoSeccion({ tipo, titulo, descripcion, onReintentar }: Props) {
    if (tipo === 'cargando') {
        return (
            <div role="status" aria-label={titulo} className="flex flex-col gap-3 py-2">
                <div className="h-4 w-1/3 rounded-btn bg-neutro-100 motion-safe:animate-pulse" />
                <div className="h-8 w-2/3 rounded-btn bg-neutro-100 motion-safe:animate-pulse" />
                <div className="h-4 w-1/2 rounded-btn bg-neutro-100 motion-safe:animate-pulse" />
            </div>
        );
    }

    return (
        <div
            role={tipo === 'error' ? 'alert' : 'status'}
            className="flex flex-col items-center gap-2 px-2 py-6 text-center"
        >
            <p
                className={
                    tipo === 'error'
                        ? 'text-sm font-semibold text-estado-lleno-texto'
                        : 'text-sm font-semibold text-neutro-900'
                }
            >
                {titulo}
            </p>
            {descripcion && <p className="max-w-xs text-[13px] text-neutro-600">{descripcion}</p>}
            {tipo === 'error' && onReintentar && (
                <button
                    type="button"
                    onClick={onReintentar}
                    className="mt-1 rounded-btn bg-marca-claro px-4 py-2 text-sm font-semibold text-marca-primario hover:bg-marca-claro/70"
                >
                    Reintentar
                </button>
            )}
        </div>
    );
}

export function Tarjeta({
    children,
    className = '',
    compacta = false,
}: {
    children: ReactNode;
    className?: string;
    compacta?: boolean;
}) {
    return (
        <section
            className={cn(
                'rounded-card border border-borde-suave bg-neutro-0 p-6 shadow-none',
                compacta && 'min-w-0',
                className,
            )}
        >
            {children}
        </section>
    );
}