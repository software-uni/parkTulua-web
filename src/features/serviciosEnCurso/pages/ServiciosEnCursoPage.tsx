import { useMemo, useState } from 'react';
import { mensajeDeError } from '../../../core/lib/mensajeDeError';
import { EstadoVacio } from '../../../shared/components/EstadoVacio';
import { FiltrosEstado, type OpcionFiltro } from '../../../shared/components/FiltrosEstado';
import { useAuth } from '../../auth/hooks/useAuth';
import { ServiciosEnCursoTabla } from '../components/ServiciosEnCursoTabla';
import { useServiciosEnCurso } from '../hooks/useServiciosEnCurso';
import { coincide, contarPorFiltro, textoCantidad } from '../lib/estados';
import type { FiltroEstadoSolicitud } from '../types/serviciosEnCurso.types';

const OPCIONES_FILTRO: ReadonlyArray<OpcionFiltro<FiltroEstadoSolicitud>> = [
  { valor: 'todos', etiqueta: 'Todos' },
  { valor: 'en_proceso', etiqueta: 'En proceso' },
  { valor: 'en_espera', etiqueta: 'En espera' },
];

const MENSAJE_VACIO: Record<FiltroEstadoSolicitud, { titulo: string; descripcion: string }> = {
  todos: {
    titulo: 'No hay servicios en curso',
    descripcion: 'Cuando un conductor pida un servicio, aparecerá aquí.',
  },
  en_proceso: {
    titulo: 'No hay servicios en proceso',
    descripcion: 'Los servicios que empieces a atender aparecerán aquí.',
  },
  en_espera: {
    titulo: 'No hay servicios en espera',
    descripcion: 'Los servicios recién pedidos aparecerán aquí.',
  },
};

export function ServiciosEnCursoPage() {
  const { access } = useAuth();
  const parqueaderoId = access?.activa.parqueaderoId;
  const servicios = useServiciosEnCurso(parqueaderoId);
  const [filtro, setFiltro] = useState<FiltroEstadoSolicitud>('todos');

  const lista = servicios.data;
  const conteos = useMemo(() => contarPorFiltro(lista ?? []), [lista]);
  const visibles = useMemo(() => (lista ?? []).filter((s) => coincide(s, filtro)), [lista, filtro]);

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
          titulo="No pudimos cargar los servicios en curso"
          descripcion={mensajeDeError(servicios.error, 'Intenta de nuevo en unos segundos.')}
          accion={<BotonReintentar onClick={() => void servicios.refetch()} />}
        />
      );
    }
    if (visibles.length === 0) {
      const vacio = MENSAJE_VACIO[filtro];
      return <EstadoVacio titulo={vacio.titulo} descripcion={vacio.descripcion} />;
    }
    return <ServiciosEnCursoTabla servicios={visibles} />;
  }

  return (
    <section className="flex flex-col gap-6 p-8">
      <header>
        <h1 className="text-2xl font-bold text-neutro-900">Servicios en curso</h1>
        <p className="mt-1 text-sm text-neutro-600">{textoCantidad(conteos.todos)}</p>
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
