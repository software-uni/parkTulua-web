import { cn } from '../../../core/lib/cn';
import {
    ETIQUETA_NIVEL_PARQUEADERO,
    type NivelEstadoParqueadero,
} from '../types/dashboard.types';

const ESTILOS: Record<NivelEstadoParqueadero, { chip: string; punto: string }> = {
    operativo: {
        chip: 'bg-estado-disponible-bg text-estado-disponible-texto',
        punto: 'bg-estado-disponible',
    },
    'pocos-cupos': { chip: 'bg-estado-poca-bg text-estado-poca-texto', punto: 'bg-estado-poca' },
    lleno: { chip: 'bg-estado-lleno-bg text-estado-lleno-texto', punto: 'bg-estado-lleno' },
};

export function EstadoParqueaderoChip({ nivel }: { nivel: NivelEstadoParqueadero }) {
    const estilo = ESTILOS[nivel];
    return (
        <span
            className={cn(
                'inline-flex items-center gap-2 rounded-chip px-3 py-2 text-xs font-medium',
                estilo.chip,
            )}
        >
            <span aria-hidden="true" className={cn('size-2 rounded-chip', estilo.punto)} />
            Estado del parqueadero: {ETIQUETA_NIVEL_PARQUEADERO[nivel]}
        </span>
    );
}