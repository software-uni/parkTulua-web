 import { useMemo, useState } from 'react';
import { mensajeDeError } from '../../../core/lib/mensajeDeError';
import { EstadoVacio } from '../../../shared/components/EstadoVacio';
import { FiltrosEstado, type OpcionFiltro } from '../../../shared/components/FiltrosEstado';
import { useAuth } from '../../auth/hooks/useAuth';
import { NuevoServicioBoton } from '../components/NuevoServicioBoton';
import { ServiciosTabla } from '../components/ServiciosTabla';
import { useServicios } from '../hooks/useServicios';
import type { FiltroEstadoServicio } from '../types/catalogo.types';
import type { Servicio } from '../types/servicio.types';

const OPCIONES_FILTRO: ReadonlyArray<OpcionFiltro<FiltroEstadoServicio>> = [
  { valor: 'todos', etiqueta: 'Todos' },
  { valor: 'activo', etiqueta: 'Activos' },
  { valor: 'inactivo', etiqueta: 'Inactivos' },
];

const MENSAJE_VACIO: Record<FiltroEstadoServicio, { titulo: string; descripcion: string }> = {
  todos: {
    titulo: 'Aún no hay servicios',
    descripcion: 'Cuando haya servicios en el catálogo, aparecerán aquí.',
  },
  activo: {
    titulo: 'No hay servicios activos',
    descripcion: 'Prueba con otro filtro para ver los demás servicios.',
  },
  inactivo: {
    titulo: 'No hay servicios inactivos',
    descripcion: 'Los servicios que se desactiven aparecerán aquí.',
  },
};

function coincide(servicio: Servicio, filtro: FiltroEstadoServicio): boolean {
  if (filtro === 'todos') return true;
  return filtro === 'activo' ? servicio.activo : !servicio.activo;
}

export function CatalogoPage() {
  const { access } = useAuth();
  const parqueaderoId = access?.activa.parqueaderoId;
  const servicios = useServicios(parqueaderoId);
  const [filtro, setFiltro] = useState<FiltroEstadoServicio>('todos');

  const lista = servicios.data;
  const conteos = useMemo<Record<FiltroEstadoServicio, number>>(
    () => ({
      todos: lista?.length ?? 0,
      activo: lista?.filter((s) => s.activo).length ?? 0,
      inactivo: lista?.filter((s) => !s.activo).length ?? 0,
    }),
    [lista],
  );
  const visibles = useMemo(
    () => (lista ?? []).filter((s) => coincide(s, filtro)),
    [lista, filtro],
  );

  function renderContenido() {
    if (!parqueaderoId) {
      return (
        <EstadoVacio
          tono="error"
          titulo="No encontramos tu parqueadero"
          descripcion="Cierra sesión y vuelve a ingresar."
        />
      );
    }
    if (servicios.isPending) {
      return <EstadoVacio titulo="Cargando servicios…" />;
    }
    if (servicios.isError) {
      return (
        <EstadoVacio
          tono="error"
          titulo="No pudimos cargar el catálogo de servicios"
          descripcion={mensajeDeError(servicios.error, 'Intenta de nuevo en unos segundos.')}
          accion={<BotonReintentar onClick={() => void servicios.refetch()} />}
        />
      );
    }
    if (visibles.length === 0) {
      const vacio = MENSAJE_VACIO[filtro];
      return <EstadoVacio titulo={vacio.titulo} descripcion={vacio.descripcion} />;
    }
    return <ServiciosTabla servicios={visibles} />;
  }

  return (
    <section className="flex flex-col gap-6 p-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutro-900">Catálogo de servicios</h1>
          <p className="mt-1 text-sm text-neutro-600">
            Servicios complementarios de tu parqueadero, con su precio y duración.
          </p>
        </div>
        {parqueaderoId && <NuevoServicioBoton parqueaderoId={parqueaderoId} />}
      </header>

      <FiltrosEstado
        valor={filtro}
        onChange={setFiltro}
        opciones={OPCIONES_FILTRO}
        conteos={conteos}
      />
      {renderContenido()}
    </section>
  );
}

function BotonReintentar({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-btn bg-marca-claro px-4 py-2 text-sm font-semibold text-marca-primario hover:bg-marca-claro/70"
    >
      Reintentar
    </button>
  );
}