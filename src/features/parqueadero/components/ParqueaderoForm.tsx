import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import type { UbicacionResultado } from '../hooks/useUbicacion';
import type {
    CampoFormulario,
    ModoParqueadero,
    ResultadoEnvio,
} from '../types/formularioParqueadero.types';
import type { CodigoTipoVehiculo, TipoVehiculoConfig } from '../types/parqueadero.types';
import {
    perfilParqueaderoSchema,
    type PerfilParqueaderoFormValues,
} from '../types/perfilParqueadero.schema';
import { DatosParqueaderoCard } from './DatosParqueaderoCard';
import { TiposVehiculoCard } from './TiposVehiculoCard';

interface ParqueaderoFormProps {
    modo: ModoParqueadero;
    valoresIniciales: PerfilParqueaderoFormValues;
    /** Debe capturar sus propios errores y devolver el resultado; nunca lanzar. */
    onSubmit: (valores: PerfilParqueaderoFormValues) => Promise<ResultadoEnvio>;
    /** Se llama después de restaurar el formulario (p. ej. para volver a la pantalla anterior). */
    onCancelar?: () => void;
    /** Error general de la operación (no de un campo), se muestra en el recuadro rojo. */
    errorGeneral?: string | null;
    /** Se muestra a la derecha del título (p. ej. el botón «Registrar otro parqueadero»). */
    accionesEncabezado?: ReactNode;
}

const opcionesCambio = { shouldDirty: true, shouldValidate: true } as const;

const TEXTOS = {
    crear: {
        etiqueta: 'Nuevo parqueadero',
        titulo: 'Registrar otro parqueadero',
        descripcion: 'Ingresa los datos del nuevo parqueadero y qué vehículos recibirá.',
        nota: 'Quedarás como propietario del nuevo parqueadero.',
        guardar: 'Registrar parqueadero',
        guardando: 'Registrando…',
    },
    editar: {
        etiqueta: 'Perfil del parqueadero',
        titulo: 'Perfil del parqueadero',
        descripcion: 'Los datos de tu parqueadero y qué vehículos recibe.',
        nota: 'Los cambios aplican solo a este parqueadero.',
        guardar: 'Guardar cambios',
        guardando: 'Guardando…',
    },
} as const;

export function ParqueaderoForm({
                                    modo,
                                    valoresIniciales,
                                    onSubmit,
                                    onCancelar,
                                    errorGeneral,
                                    accionesEncabezado,
                                }: ParqueaderoFormProps) {
    const textos = TEXTOS[modo];

    const {
        control,
        setValue,
        setError,
        reset,
        handleSubmit,
        formState: { isDirty, isSubmitting, errors },
    } = useForm<PerfilParqueaderoFormValues>({
        resolver: zodResolver(perfilParqueaderoSchema),
        defaultValues: valoresIniciales,
        values: valoresIniciales,
        resetOptions: { keepDirtyValues: true },
    });

    const nombre = useWatch({ control, name: 'nombre' });
    const direccion = useWatch({ control, name: 'direccion' });
    const latitud = useWatch({ control, name: 'latitud' });
    const longitud = useWatch({ control, name: 'longitud' });
    const tipos = useWatch({ control, name: 'tipos' });

    function aplicarUbicacion(resultado: UbicacionResultado) {
        setValue('latitud', resultado.latitud, opcionesCambio);
        setValue('longitud', resultado.longitud, opcionesCambio);
        if (resultado.direccion) setValue('direccion', resultado.direccion, opcionesCambio);
    }

    function cambiarTipo(codigo: CodigoTipoVehiculo, cambios: Partial<TipoVehiculoConfig>) {
        const indice = tipos.findIndex((tipo) => tipo.codigo === codigo);
        if (indice === -1) return;
        setValue(`tipos.${indice}`, { ...tipos[indice], ...cambios }, opcionesCambio);
    }

    /** Muestra junto al campo correcto un error que devolvió el servidor. */
    function marcarErrorCampo(campo: CampoFormulario, mensaje: string) {
        const error = { type: 'server', message: mensaje };
        switch (campo) {
            case 'nombre':
                setError('nombre', error, { shouldFocus: true });
                break;
            case 'direccion':
                setError('direccion', error, { shouldFocus: true });
                break;
            case 'ubicacion':
                setError('latitud', error);
                break;
            case 'tipos':
                setError('root.tipos', error);
                break;
        }
    }

    async function guardar(valores: PerfilParqueaderoFormValues) {
        const resultado = await onSubmit(valores);
        if (resultado.ok) {
            if (modo === 'editar') reset(valores);
            return;
        }
        if (resultado.campo && resultado.mensaje) {
            marcarErrorCampo(resultado.campo, resultado.mensaje);
        }
    }

    const mensajesTipos = new Set<string>();
    if (Array.isArray(errors.tipos)) {
        for (const tipo of errors.tipos) {
            if (tipo?.capacidad?.message) mensajesTipos.add(tipo.capacidad.message);
        }
    }
    if (errors.root?.tipos?.message) mensajesTipos.add(errors.root.tipos.message);
    const erroresTipos = Array.from(mensajesTipos);

    const errorUbicacion = errors.latitud?.message ?? errors.longitud?.message;

    const bloquearGuardar = isSubmitting || (modo === 'editar' && !isDirty);
    const bloquearCancelar = isSubmitting || (modo === 'editar' && !isDirty);

    return (
        <form onSubmit={handleSubmit(guardar)} noValidate className="w-full space-y-6">
            <header className="flex flex-col gap-4 pb-1 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-marca-primario">
                        <MapPin className="size-3.5" aria-hidden="true" />
                        {textos.etiqueta}
                    </p>
                    <h1 className="text-2xl font-bold tracking-tight text-neutro-900 sm:text-3xl">{textos.titulo}</h1>
                    <p className="mt-2 text-sm text-neutro-600">{textos.descripcion}</p>
                </div>
                {accionesEncabezado}
            </header>

            <DatosParqueaderoCard
                modo={modo}
                nombre={nombre}
                direccion={direccion}
                latitud={latitud}
                longitud={longitud}
                onNombreChange={(valor) => setValue('nombre', valor, opcionesCambio)}
                onDireccionChange={(valor) => setValue('direccion', valor, opcionesCambio)}
                onUbicacionChange={aplicarUbicacion}
                errorNombre={errors.nombre?.message}
                errorDireccion={errors.direccion?.message}
                errorUbicacion={errorUbicacion}
                deshabilitado={isSubmitting}
            />

            <TiposVehiculoCard
                modo={modo}
                tipos={tipos}
                onAdmiteChange={(codigo, admite) => cambiarTipo(codigo, { admite })}
                onCapacidadChange={(codigo, capacidad) => cambiarTipo(codigo, { capacidad })}
            />

            {(erroresTipos.length > 0 || !!errorGeneral) && (
                <div role="alert" className="rounded-btn border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {erroresTipos.map((mensaje) => (
                        <p key={mensaje}>{mensaje}</p>
                    ))}
                    {errorGeneral && <p>{errorGeneral}</p>}
                </div>
            )}

            <div className="flex flex-col-reverse items-center gap-4 border-t border-neutro-300 pt-6 sm:flex-row sm:justify-between">
                <p className="text-xs text-neutro-600">{textos.nota}</p>
                <div className="flex w-full gap-4 sm:w-auto">
                    <button
                        type="button"
                        disabled={bloquearCancelar}
                        onClick={() => {
                            reset();
                            onCancelar?.();
                        }}
                        className="w-full rounded-btn border border-neutro-300 bg-neutro-0 px-4 py-2.5 text-sm font-semibold text-neutro-900 transition-colors hover:bg-neutro-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-primario disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={bloquearGuardar}
                        className="w-full rounded-btn bg-marca-primario px-4 py-2.5 text-sm font-semibold text-neutro-0 shadow-card transition-colors hover:bg-marca-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-primario disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                        {isSubmitting ? textos.guardando : textos.guardar}
                    </button>
                </div>
            </div>
        </form>
    );
}