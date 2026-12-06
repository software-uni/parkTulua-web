import { useState } from 'react';
import { mensajeDeError } from '../../../core/lib/mensajeDeError';
import { EstadoVacio } from '../../../shared/components/EstadoVacio';
import { FiltrosEstado, type OpcionFiltro } from '../../../shared/components/FiltrosEstado';
import { useAuth } from '../../auth/hooks/useAuth';
import { ReservasTabla } from '../components/ReservasTabla';
import { useReservas } from '../hooks/useReservas';
import type { FiltroReservas } from '../types/reserva.types';

const OPCIONES: ReadonlyArray<OpcionFiltro<FiltroReservas>> = [
  { valor: 'todas', etiqueta: 'Todas' },
  { valor: 'dentro', etiqueta: 'Dentro' },
  { valor: 'por_llegar', etiqueta: 'Por llegar' },
];

export function ReservasPage() {
  const { access } = useAuth();
  const [filtro, setFiltro] = useState<FiltroReservas>('todas');
  const reservas = useReservas(access?.activa.parqueaderoId);

  const todas = reservas.data ?? [];
  const conteos: Record<FiltroReservas, number> = {
    todas: todas.length,
    dentro: todas.filter((r) => r.estado === 'dentro').length,
    por_llegar: todas.filter((r) => r.estado === 'por_llegar').length,
  };
  const visibles = filtro === 'todas' ? todas : todas.filter((r) => r.estado === filtro);

  function renderContenido() {
    if (reservas.isPending) return <EstadoVacio titulo="Cargando reservas…" />;
    if (reservas.isError) {
      return (
        <EstadoVacio
          tono="error"
          titulo="No pudimos cargar las reservas"
          descripcion={mensajeDeError(reservas.error, 'Intenta de nuevo en unos segundos.')}
          accion={
            <button
              type="button"
              onClick={() => void reservas.refetch()}
              className="rounded-btn bg-marca-claro px-4 py-2 text-sm font-semibold text-marca-primario"
            >
              Reintentar
            </button>
          }
        />
      );
    }
    if (visibles.length === 0) {
      return <EstadoVacio titulo="No hay reservas para mostrar" />;
    }
    return <ReservasTabla reservas={visibles} />;
  }

  return (
    <section className="flex flex-col gap-6 p-8">
      <header>
        <h1 className="text-2xl font-bold text-neutro-900">Reservas</h1>
        <p className="mt-1 text-sm text-neutro-600">{access?.activa.parqueaderoNombre} · hoy</p>
      </header>
      <FiltrosEstado valor={filtro} onChange={setFiltro} opciones={OPCIONES} conteos={conteos} />
      {renderContenido()}
    </section>
  );
}