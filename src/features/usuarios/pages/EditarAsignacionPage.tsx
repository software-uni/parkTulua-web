import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft } from 'lucide-react';
import { mensajeDeError } from '../../../core/lib/mensajeDeError';
import { useAuth } from '../../auth';
import { EstadoVacio } from '../../../shared/components/EstadoVacio';
import { InterruptorAcceso } from '../components/InterruptorAcceso';
import { PermisosMatriz } from '../components/PermisosMatriz';
import { PermisosReferencia } from '../components/PermisosReferencia';
import { RolSelector } from '../components/RolSelector';
import { UsuarioAvatar } from '../components/UsuarioAvatar';
import { useActualizarAsignacion, useAsignacion } from '../hooks/useUsuarios';
import {
    editarAsignacionSchema,
    type EditarAsignacionFormValues,
} from '../types/editarAsignacion.schema';
import { PERMISOS_PERSONALIZADO_INICIAL } from '../types/permisos.types';
import {
    ETIQUETA_ROL,
    UsuariosApiError,
    type AsignacionConUsuario,
    type RolAsignable,
} from '../types/usuario.types';
import type { ReactNode } from 'react';

export function EditarAsignacionPage() {
    const { asignacionId } = useParams();
    const { access } = useAuth();
    const parqueaderoActivoId = access?.activa.parqueaderoId;
    const consulta = useAsignacion(asignacionId, parqueaderoActivoId);

    const volver = (
        <Link
            to=".."
            className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-marca-primario hover:underline"
        >
            <ChevronLeft aria-hidden="true" className="size-[18px]" />
            Usuarios
        </Link>
    );

    function contenido(): ReactNode {
        if (consulta.isPending) return <EstadoVacio titulo="Cargando datos de la persona…" />;
        if (consulta.isError) {
            return (
                <EstadoVacio
                    tono="error"
                    titulo="No pudimos cargar los datos de la persona"
                    descripcion={mensajeDeError(consulta.error, 'Intenta de nuevo en unos segundos.')}
                    accion={
                        <button
                            type="button"
                            onClick={() => void consulta.refetch()}
                            className="rounded-btn bg-marca-claro px-4 py-2 text-sm font-semibold text-marca-primario"
                        >
                            Reintentar
                        </button>
                    }
                />
            );
        }

        const asignacion = consulta.data;
        // R-03 / RN-10: solo se edita la asignación del parqueadero que se está usando.
        if (!asignacion || asignacion.parqueaderoId !== parqueaderoActivoId) {
            return (
                <EstadoVacio
                    titulo="No encontramos a esta persona"
                    descripcion="Puede que ya no pertenezca a este parqueadero."
                />
            );
        }
        if (asignacion.rol === 'propietario') {
            return (
                <EstadoVacio
                    titulo="El propietario no se puede editar"
                    descripcion="Su rol y su acceso no se cambian desde esta pantalla."
                />
            );
        }
        return <FormularioAsignacion asignacion={asignacion} parqueaderoId={asignacion.parqueaderoId} />;
    }

    return (
        <section className="flex flex-col gap-6 p-8">
            <header className="flex flex-col gap-1.5">
                {volver}
                <h1 className="text-2xl font-bold text-neutro-900">Editar permisos</h1>
                <p className="text-sm text-neutro-600">
                    Cambia el rol o ajusta lo que puede hacer en el panel.
                </p>
            </header>
            {contenido()}
        </section>
    );
}

function FormularioAsignacion({
                                  asignacion,
                                  parqueaderoId,
                              }: {
    asignacion: AsignacionConUsuario;
    parqueaderoId: string;
}) {
    const navigate = useNavigate();
    const actualizar = useActualizarAsignacion();
    const [errorGeneral, setErrorGeneral] = useState<string | null>(null);

    // El propietario ya se descartó arriba, así que el rol actual es operador, supervisor o personalizado.
    const rolActual: RolAsignable = asignacion.rol === 'propietario' ? 'operador' : asignacion.rol;

    const {
        control,
        register,
        handleSubmit,
        formState: { errors, isDirty },
    } = useForm<EditarAsignacionFormValues>({
        resolver: zodResolver(editarAsignacionSchema),
        defaultValues: {
            rol: rolActual,
            activo: asignacion.estado === 'activo',
            permisos: { ...(asignacion.permisos ?? PERMISOS_PERSONALIZADO_INICIAL) },
        },
    });
    const rolElegido = useWatch({ control, name: 'rol' });

    const onSubmit = handleSubmit(async (valores) => {
        setErrorGeneral(null);
        try {
            await actualizar.mutateAsync({
                parqueaderoId,
                asignacionId: asignacion.id,
                rol: valores.rol,
                estado: valores.activo ? 'activo' : 'inactivo',
                permisos: valores.rol === 'personalizado' ? valores.permisos : undefined,
            });
            navigate('..', { state: { avisoEdicion: { nombre: asignacion.nombreCompleto } } });
        } catch (error) {
            setErrorGeneral(
                error instanceof UsuariosApiError
                    ? error.message
                    : 'No fue posible guardar los cambios. Inténtalo nuevamente.',
            );
        }
    });

    const ocupado = actualizar.isPending;
    const esPersonalizado = rolElegido === 'personalizado';

    return (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
            <Tarjeta titulo="1 · Usuario">
                <div className="flex items-center gap-3">
                    <UsuarioAvatar nombre={asignacion.nombreCompleto} destacado />
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-semibold text-neutro-900">
                            {asignacion.nombreCompleto}
                        </p>
                        <p className="truncate text-[13px] text-neutro-600">{asignacion.correo}</p>
                    </div>
                    <label className="flex items-center gap-3 text-[13px] font-semibold text-neutro-900">
                        Acceso a este parqueadero
                        <Controller
                            control={control}
                            name="activo"
                            render={({ field }) => (
                                <InterruptorAcceso
                                    activo={field.value}
                                    onChange={field.onChange}
                                    etiqueta="Acceso a este parqueadero"
                                    disabled={ocupado}
                                />
                            )}
                        />
                    </label>
                </div>
            </Tarjeta>

            <Tarjeta titulo="2 · Rol" subtitulo="Elige uno y ya aplicamos los permisos habituales.">
                <RolSelector registro={register('rol')} error={errors.rol?.message} />
            </Tarjeta>

            <Tarjeta
                titulo="3 · Permisos"
                subtitulo={
                    esPersonalizado
                        ? 'Elige qué puede hacer en cada módulo. Aplica solo a este parqueadero.'
                        : `Estos son los permisos habituales del rol ${ETIQUETA_ROL[rolElegido]}. Son de referencia: para ajustarlos uno a uno elige el rol Personalizado.`
                }
            >
                {esPersonalizado ? (
                    <Controller
                        control={control}
                        name="permisos"
                        render={({ field }) => (
                            <PermisosMatriz
                                valor={field.value}
                                onChange={field.onChange}
                                disabled={ocupado}
                            />
                        )}
                    />
                ) : (
                    <PermisosReferencia rol={rolElegido} />
                )}
                {errors.permisos?.message && (
                    <p role="alert" className="text-sm text-estado-lleno-texto">
                        {errors.permisos.message}
                    </p>
                )}
                <p className="text-[13px] text-neutro-600 mt-4">
                    Recuerda: la seguridad real la imponen las reglas de la base de datos, no esta pantalla.
                </p>
            </Tarjeta>

            {errorGeneral && (
                <p
                    role="alert"
                    className="rounded-card bg-estado-lleno-bg px-4 py-3 text-sm text-estado-lleno-texto"
                >
                    {errorGeneral}
                </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
                <p className="flex-1 text-[13px] text-neutro-600">
                    Los cambios aplican solo a este parqueadero.
                </p>
                <button
                    type="button"
                    onClick={() => navigate('..')}
                    disabled={ocupado}
                    className="rounded-[12px] border-[1.5px] border-neutro-300 bg-neutro-0 px-5 py-[13px] text-[15px] font-semibold text-neutro-900 transition-colors hover:bg-neutro-100 disabled:opacity-60"
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    disabled={ocupado || !isDirty}
                    className="rounded-[12px] bg-marca-primario px-5 py-[13px] text-[15px] font-semibold text-neutro-0 transition-colors hover:bg-marca-oscuro disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {ocupado ? 'Guardando…' : 'Guardar cambios'}
                </button>
            </div>
        </form>
    );
}

function Tarjeta({
                     titulo,
                     subtitulo,
                     children,
                 }: {
    titulo: string;
    subtitulo?: string;
    children: ReactNode;
}) {
    return (
        <div className="flex flex-col gap-4 rounded-card border border-neutro-300 bg-neutro-0 p-6">
            <div className="flex flex-col gap-0.5">
                <h2 className="text-base font-semibold text-neutro-900">{titulo}</h2>
                {subtitulo && <p className="text-[13px] text-neutro-600">{subtitulo}</p>}
            </div>
            {children}
        </div>
    );
}