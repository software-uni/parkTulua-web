import { useId } from 'react';
import { cn } from '../../../core/lib/cn';
import {
    ETIQUETA_NIVEL,
    MODULOS_PERMISO,
    NIVELES_PERMISO,
    type ModuloPermiso,
    type NivelPermiso,
    type PermisosPersonalizados,
} from '../types/permisos.types';

const ESTILO_ACTIVO: Record<NivelPermiso, string> = {
    'sin-acceso': 'bg-neutro-0 text-neutro-900 shadow-sm',
    ver: 'bg-acento-claro text-acento',
    editar: 'bg-marca-primario text-neutro-0',
};

interface Props {
    valor: PermisosPersonalizados;
    onChange: (siguiente: PermisosPersonalizados) => void;
    disabled?: boolean;
}

/** Tabla de permisos por módulo, editable: un nivel (Sin acceso / Ver / Editar) por módulo. */
export function PermisosMatriz({ valor, onChange, disabled = false }: Props) {
    const idBase = useId();

    const cambiar = (modulo: ModuloPermiso, nivel: NivelPermiso) => {
        if (disabled || valor[modulo] === nivel) return;
        onChange({ ...valor, [modulo]: nivel });
    };

    return (
        <div className="grid gap-x-10 md:grid-cols-2">
            {MODULOS_PERMISO.map(({ id, etiqueta }) => (
                <div
                    key={id}
                    className="flex items-center justify-between gap-4 border-b border-neutro-300/70 py-3"
                >
                    <span id={`${idBase}-${id}`} className="text-sm font-medium text-neutro-900">
                        {etiqueta}
                    </span>
                    <div
                        role="radiogroup"
                        aria-labelledby={`${idBase}-${id}`}
                        className="inline-flex gap-0.5 rounded-btn bg-neutro-100 p-0.5"
                    >
                        {NIVELES_PERMISO.map((nivel) => {
                            const activo = valor[id] === nivel;
                            return (
                                <label
                                    key={nivel}
                                    className={cn(
                                        'rounded-[6px] px-3 py-1.5 text-xs font-semibold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-marca-primario',
                                        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
                                        activo
                                            ? ESTILO_ACTIVO[nivel]
                                            : 'text-neutro-600/70 hover:text-neutro-900',
                                    )}
                                >
                                    <input
                                        type="radio"
                                        name={`${idBase}-${id}`}
                                        value={nivel}
                                        checked={activo}
                                        disabled={disabled}
                                        onChange={() => cambiar(id, nivel)}
                                        className="sr-only"
                                    />
                                    {ETIQUETA_NIVEL[nivel]}
                                </label>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
}