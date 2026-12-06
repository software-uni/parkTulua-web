import { Plus } from 'lucide-react';
import { Link } from 'react-router';
import { MENSAJES, describirError, notificar } from '../../../core/notificaciones';
import { useAuth } from '../../auth/hooks/useAuth';
import { ParqueaderoForm } from '../components/ParqueaderoForm';
import { useGuardarPerfil } from '../hooks/useGuardarPerfil';
import { useMiParqueaderoId } from '../hooks/useMiParqueaderoId';
import { useParqueaderoPerfil } from '../hooks/useParqueaderoPerfil';
import type { ResultadoEnvio } from '../types/formularioParqueadero.types';
import type { PerfilParqueadero } from '../types/parqueadero.types';
import type { PerfilParqueaderoFormValues } from '../types/perfilParqueadero.schema';

/** El formulario no maneja el id; lo conserva el perfil original. */
function perfilAValores(perfil: PerfilParqueadero): PerfilParqueaderoFormValues {
  return {
    nombre: perfil.nombre,
    direccion: perfil.direccion,
    latitud: perfil.latitud,
    longitud: perfil.longitud,
    tipos: perfil.tipos,
  };
}

export function PerfilParqueaderoPage() {
  const idQuery = useMiParqueaderoId();
  const perfilQuery = useParqueaderoPerfil(idQuery.data);

  const isLoading = idQuery.isLoading || perfilQuery.isLoading;
  const error = idQuery.error ?? perfilQuery.error;
  const perfil = perfilQuery.data;

  if (isLoading) {
    return <p className="p-6 text-sm text-neutro-600">Cargando perfil…</p>;
  }

  if (error || !perfil) {
    const reintentar = () => (idQuery.isError ? idQuery.refetch() : perfilQuery.refetch());
    return (
        <div className="p-6 text-sm">
          <p className="text-red-600">{error?.message ?? 'No se pudo cargar el perfil.'}</p>
          <button type="button" onClick={reintentar} className="mt-3 font-semibold text-marca-primario">
            Reintentar
          </button>
        </div>
    );
  }

  return <PerfilParqueaderoEditar perfil={perfil} />;
}

function PerfilParqueaderoEditar({ perfil }: { perfil: PerfilParqueadero }) {
  const guardarMutation = useGuardarPerfil(perfil.parqueaderoId);
  const { access } = useAuth();
  const esPropietario = access?.activa.rol === 'propietario';

  async function guardar(valores: PerfilParqueaderoFormValues): Promise<ResultadoEnvio> {
    try {
      await guardarMutation.mutateAsync({ valores, original: perfil });
      notificar.exito(MENSAJES.guardado);
      return { ok: true };
    } catch (error) {
      notificar.error(describirError(error, MENSAJES.errorAlGuardar), { id: 'guardar-perfil' });
      return { ok: false };
    }
  }

  return (
      <ParqueaderoForm
          modo="editar"
          valoresIniciales={perfilAValores(perfil)}
          onSubmit={guardar}
          onCancelar={() => guardarMutation.reset()}
          errorGeneral={guardarMutation.isError ? guardarMutation.error.message : null}
          accionesEncabezado={
            esPropietario ? (
                <Link
                    to="/perfil/nuevo"
                    className="inline-flex items-center justify-center gap-2 rounded-btn border border-marca-primario/30 bg-marca-claro px-4 py-2.5 text-sm font-semibold text-marca-primario transition-colors hover:bg-marca-claro/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-primario"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Registrar otro parqueadero
                </Link>
            ) : null
          }
      />
  );
}