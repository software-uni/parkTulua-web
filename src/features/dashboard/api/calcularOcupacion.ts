import type {
    CapacidadTipo,
    NivelEstadoParqueadero,
    Ocupacion,
} from '../types/dashboard.types';

/** Por debajo de este porcentaje de cupos libres se avisa «Pocos cupos». Valor propuesto, por ratificar. */
export const UMBRAL_POCOS_CUPOS = 0.1;

export interface EntradaOcupacion {
    tipos: CapacidadTipo[];
    /** `tipo_vehiculo_id` de cada estancia en curso. */
    estanciasEnCurso: string[];
    /** `tipo_vehiculo_id` de cada reserva por llegar (pendiente o confirmada). */
    reservasPorLlegar: string[];
}

function contarPorTipo(ids: string[]): Map<string, number> {
    const conteo = new Map<string, number>();
    for (const id of ids) conteo.set(id, (conteo.get(id) ?? 0) + 1);
    return conteo;
}

/**
 * Ocupación según D-ER3-01 (UNI-8): cada estancia en curso y cada reserva por llegar consume un cupo
 * del tipo de su vehículo, sin equivalencias entre tipos. Libres de un tipo = capacidad − consumidos
 * (nunca menos de 0). Una reserva ya utilizada no se cuenta aparte: ya es una estancia.
 * La fórmula está aquí y en ningún otro sitio: si el grupo la ajusta, se cambia solo este archivo.
 */
export function calcularOcupacion({
                                      tipos,
                                      estanciasEnCurso,
                                      reservasPorLlegar,
                                  }: EntradaOcupacion): Ocupacion {
    const enCurso = contarPorTipo(estanciasEnCurso);
    const porLlegar = contarPorTipo(reservasPorLlegar);

    const porTipo = tipos.map((tipo) => {
        const consumidos = (enCurso.get(tipo.tipoId) ?? 0) + (porLlegar.get(tipo.tipoId) ?? 0);
        const ocupados = Math.min(consumidos, tipo.capacidad);
        return { ...tipo, ocupados, libres: tipo.capacidad - ocupados };
    });

    const capacidad = porTipo.reduce((suma, tipo) => suma + tipo.capacidad, 0);
    const ocupados = porTipo.reduce((suma, tipo) => suma + tipo.ocupados, 0);
    const porcentaje = capacidad === 0 ? 0 : Math.round((ocupados / capacidad) * 100);

    return { capacidad, ocupados, libres: capacidad - ocupados, porcentaje, porTipo };
}

/** Estado del parqueadero a partir de sus cupos libres (el diseño muestra «Operativo»). */
export function nivelEstadoParqueadero(ocupacion: Ocupacion): NivelEstadoParqueadero {
    if (ocupacion.capacidad > 0 && ocupacion.libres === 0) return 'lleno';
    if (ocupacion.capacidad > 0 && ocupacion.libres / ocupacion.capacidad <= UMBRAL_POCOS_CUPOS) {
        return 'pocos-cupos';
    }
    return 'operativo';
}