import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { formatearPesos } from '../../../core/lib/formatear';
import { mensajeDeError } from '../../../core/lib/mensajeDeError';
import { EstadoVacio } from '../../../shared/components/EstadoVacio';
import { useAuth } from '../../auth/hooks/useAuth';
import { CodigoSeisDigitos } from '../components/CodigoSeisDigitos';
import { PorRetirarTabla } from '../components/PorRetirarTabla';
import { useConfirmarSalida, usePorRetirar } from '../hooks/useRetiro';
import { LONGITUD_CODIGO, mensajeDeRechazo } from '../lib/mensajesRetiro';

export function VerificarRetiroPage() {
  const { access } = useAuth();
  const [parametros] = useSearchParams();
  // Desde Reservas llega ?estancia=...: ese vehículo queda elegido de entrada.
  const [elegidaId, setElegidaId] = useState<string | null>(parametros.get('estancia'));
  const [codigo, setCodigo] = useState('');
  const lista = usePorRetirar(access?.activa.parqueaderoId);
  const confirmar = useConfirmarSalida();

  const estancias = lista.data ?? [];
  const elegida = estancias.find((e) => e.id === elegidaId) ?? null;
  const resultado = confirmar.data;
  const rechazo = resultado && !resultado.ok ? mensajeDeRechazo(resultado) : null;
  const salio = resultado?.ok ? resultado : null;

  function elegir(id: string) {
    setElegidaId(id);
    setCodigo('');
    confirmar.reset();
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (!elegida || codigo.length !== LONGITUD_CODIGO) return;
    confirmar.mutate(
      { estanciaId: elegida.id, codigo },
      { onSuccess: (r) => { if (r.ok) setElegidaId(null); setCodigo(''); } },
    );
  }

  function renderLista() {
    if (lista.isPending) return <EstadoVacio titulo="Cargando vehículos…" />;
    if (lista.isError) {
      return (
        <EstadoVacio
          tono="error"
          titulo="No pudimos cargar los vehículos"
          descripcion={mensajeDeError(lista.error, 'Intenta de nuevo en unos segundos.')}
          accion={
            <button type="button" onClick={() => void lista.refetch()}
              className="rounded-btn bg-marca-claro px-4 py-2 text-sm font-semibold text-marca-primario">
              Reintentar
            </button>
          }
        />
      );
    }
    if (estancias.length === 0) {
      return <EstadoVacio titulo="No hay vehículos por retirar" descripcion="Los vehículos que ingresen aparecerán aquí." />;
    }
    return <PorRetirarTabla estancias={estancias} seleccionadaId={elegidaId} onSeleccionar={elegir} />;
  }

  return (
    <section className="flex flex-col gap-6 p-8">
      <header>
        <h1 className="text-2xl font-bold text-neutro-900">Verificar retiro</h1>
        {lista.data && (
          <p className="mt-1 text-sm text-neutro-600">
            {estancias.length === 1
              ? '1 vehículo espera su verificación de salida'
              : `${estancias.length} vehículos esperan su verificación de salida`}
          </p>
        )}
      </header>

      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <div className="w-full flex-1 rounded-card border border-borde-suave bg-neutro-0 p-6">
          <h2 className="mb-2 text-lg font-semibold text-neutro-900">Por retirar</h2>
          {renderLista()}
        </div>

        <form onSubmit={enviar} className="flex w-full flex-col gap-3 rounded-card border border-borde-suave bg-neutro-0 p-6 lg:w-[380px]">
          <h2 className="text-lg font-semibold text-neutro-900">Código de retiro</h2>

          {salio && (
            <p role="status" className="rounded-btn bg-estado-disponible-bg px-3 py-2 text-sm font-medium text-estado-disponible-texto">
              Salida confirmada.{' '}
              {salio.valorParqueo !== null
                ? `Valor del parqueo: ${formatearPesos(salio.valorParqueo)}.`
                : 'Este tipo de vehículo no tiene tarifa registrada.'}
            </p>
          )}

          {elegida ? (
            <>
              <span className="w-fit rounded-chip bg-acento-claro px-2.5 py-1 text-xs font-semibold text-acento">
                Vehículo {elegida.placa ?? 'sin placa'}
              </span>
              <p className="text-sm text-neutro-600">Pide al conductor su código de 6 dígitos.</p>
              <CodigoSeisDigitos valor={codigo} onChange={setCodigo} deshabilitado={confirmar.isPending} conError={Boolean(rechazo)} />
              {rechazo && <p role="alert" className="text-sm font-medium text-estado-lleno-texto">{rechazo}</p>}
              {confirmar.isError && (
                <p role="alert" className="text-sm font-medium text-estado-lleno-texto">{confirmar.error.message}</p>
              )}
              <button
                type="submit"
                disabled={codigo.length !== LONGITUD_CODIGO || confirmar.isPending}
                className="rounded-[10px] bg-marca-primario p-3.5 text-[15px] font-semibold text-neutro-0 hover:bg-marca-oscuro disabled:cursor-not-allowed disabled:opacity-50"
              >
                {confirmar.isPending ? 'Confirmando…' : 'Confirmar salida'}
              </button>
            </>
          ) : (
            <p className="text-sm text-neutro-600">Elige un vehículo de la lista para ingresar su código.</p>
          )}
        </form>
      </div>
    </section>
  );
}