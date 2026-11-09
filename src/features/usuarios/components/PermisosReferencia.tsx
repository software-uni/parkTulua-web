import { cn } from '../../../core/lib/cn';
import {
    ETIQUETA_NIVEL,
    MODULOS_PERMISO,
    NIVELES_PERMISO,
    PERMISOS_POR_ROL,
    type NivelPermiso,
} from '../types/permisos.types';
import type { RolPersonal } from '../types/usuario.types';

const ESTILO_ACTIVO: Record<NivelPermiso, string> = {
    'sin-acceso': 'bg-neutro-0 text-neutro-900 shadow-sm',
    ver: 'bg-acento-claro text-acento',
    editar: 'bg-marca-primario text-neutro-0',
};

/** Tabla de permisos por módulo, solo lectura: muestra lo que implica el rol elegido. */
export function PermisosReferencia({ rol }: { rol: RolPersonal }) {
    const permisos = PERMISOS_POR_ROL[rol];

    return (
        <div className="grid gap-x-10 md:grid-cols-2">
            {MODULOS_PERMISO.map(({ id, etiqueta }) => (
                <div
                    key={id}
                    className="flex items-center justify-between gap-4 border-b border-neutro-300/70 py-3"
                >
                    <span className="text-sm font-medium text-neutro-900">{etiqueta}</span>
                    <div
                        role="img"
                        aria-label={`${etiqueta}: ${ETIQUETA_NIVEL[permisos[id]]}`}
                        className="inline-flex gap-0.5 rounded-btn bg-neutro-100 p-0.5"
                    >
                        {NIVELES_PERMISO.map((nivel) => (
                            <span
                                key={nivel}
                                aria-hidden="true"
                                className={cn(
                                    'rounded-[6px] px-3 py-1.5 text-xs font-semibold',
                                    nivel === permisos[id] ? ESTILO_ACTIVO[nivel] : 'text-neutro-600/70',
                                )}
                            >
                {ETIQUETA_NIVEL[nivel]}
              </span>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}