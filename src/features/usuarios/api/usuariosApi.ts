import { supabase } from '../../../core/supabase/supabaseClient';
import { auth } from '../../../core/firebase/firebaseClient';
import {
  UsuariosApiError,
  esEstadoAsignacion,
  esRolPersonal,
  type ActualizarAsignacionInput,
  type AsignacionConUsuario,
  type ContextoAdmin,
  type NuevoUsuarioInput,
  type NuevoUsuarioResultado,
} from '../types/usuario.types';
import {
  permisosDesdeFilas,
  tieneAlgunAcceso,
  type PermisosPersonalizados,
} from '../types/permisos.types';
import { MiembroError, crearMiembroEquipo } from './crearMiembroEquipo';

interface PostgrestLikeError {
  code?: string;
  message: string;
}

const MENSAJE_SIN_ACCESO = 'Da acceso al menos a un módulo.';

/** Traduce errores de Postgres/PostgREST (RLS 42501, único 23505, datos 22023/23514) a errores de dominio. */
function traducirError(error: PostgrestLikeError, mensajePorDefecto: string): UsuariosApiError {
  switch (error.code) {
    case '42501':
      return new UsuariosApiError(
          'sin_permiso',
          'Solo el propietario puede gestionar los usuarios del parqueadero.',
          { cause: error },
      );
    case '23505':
      return new UsuariosApiError(
          'asignacion_duplicada',
          'Este correo ya tiene acceso a este parqueadero.',
          { cause: error },
      );
    case '22023':
    case '23514':
      return new UsuariosApiError(
          'datos_invalidos',
          error.message.includes('permisos_vacios') || error.message.includes('permisos_requeridos')
              ? MENSAJE_SIN_ACCESO
              : 'Revisa los datos ingresados.',
          { cause: error },
      );
    case 'P0001':
      return error.message.includes('propietario_no_editable')
          ? new UsuariosApiError('propietario_no_editable', 'El propietario no se puede editar.', {
            cause: error,
          })
          : new UsuariosApiError('desconocido', mensajePorDefecto, { cause: error });
    default:
      return new UsuariosApiError('desconocido', mensajePorDefecto, { cause: error });
  }
}

/**
 * Parqueadero que administra la persona autenticada: su primera asignación activa
 * con rol propietario. Se filtra por su UID de Firebase porque la política
 * asignacion_select_equipo deja ver también las asignaciones del resto del equipo.
 */
export async function obtenerContextoAdmin(
    parqueaderoId: string,
    asignacionId: string,
): Promise<ContextoAdmin> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new UsuariosApiError('sin_parqueadero', 'No hay una sesión activa.');
  }

  const { data, error } = await supabase
      .from('asignacion_parqueadero')
      .select('usuario_id, parqueadero_id, parqueadero ( nombre ), usuario!inner ( firebase_uid )')
      .eq('id', asignacionId)
      .eq('parqueadero_id', parqueaderoId)
      .eq('rol', 'propietario')
      .eq('estado', 'activo')
      .eq('usuario.firebase_uid', uid)
      .maybeSingle();

  if (error) throw traducirError(error, 'No se pudo cargar tu parqueadero.');
  if (!data) {
    throw new UsuariosApiError(
        'sin_parqueadero',
        'No tienes una asignación de propietario activa en este parqueadero.',
    );
  }

  return {
    usuarioId: data.usuario_id,
    parqueaderoId: data.parqueadero_id,
    nombreParqueadero: data.parqueadero?.nombre ?? 'Parqueadero',
  };
}

/** Asignaciones del parqueadero (activas e inactivas), con el propietario primero. */
export async function listarAsignaciones(parqueaderoId: string): Promise<AsignacionConUsuario[]> {
  const { data, error } = await supabase
      .from('asignacion_parqueadero')
      .select('id, usuario_id, parqueadero_id, rol, estado, created_at, usuario ( nombre_completo, correo )')
      .eq('parqueadero_id', parqueaderoId)
      .order('created_at', { ascending: true });

  if (error) throw traducirError(error, 'No se pudo cargar la lista de usuarios.');

  const asignaciones: AsignacionConUsuario[] = [];
  for (const fila of data ?? []) {
    // Filas con valores fuera del CHECK del esquema se descartan en vez de romper la lista.
    if (!esRolPersonal(fila.rol) || !esEstadoAsignacion(fila.estado)) continue;
    asignaciones.push({
      id: fila.id,
      usuarioId: fila.usuario_id,
      parqueaderoId: fila.parqueadero_id,
      rol: fila.rol,
      estado: fila.estado,
      creadoEn: fila.created_at,
      nombreCompleto: fila.usuario?.nombre_completo?.trim() || 'Sin nombre',
      correo: fila.usuario?.correo ?? '',
    });
  }

  return asignaciones.sort((a, b) => {
    if (a.rol === 'propietario' && b.rol !== 'propietario') return -1;
    if (b.rol === 'propietario' && a.rol !== 'propietario') return 1;
    return a.creadoEn.localeCompare(b.creadoEn);
  });
}

/**
 * Pide al backend que envíe la invitación por correo para crear la contraseña.
 * Requiere la Edge Function `invitar-personal` (pendiente: proveedor de correo).
 * Ya no la usa `crearUsuario`; se conserva por si otra pantalla la necesita.
 */
export async function enviarInvitacion(asignacionId: string): Promise<void> {
  const { error } = await supabase.functions.invoke('invitar-personal', {
    body: { asignacion_id: asignacionId },
  });
  if (error) {
    throw new UsuariosApiError('desconocido', 'No se pudo enviar la invitación por correo.', {
      cause: error,
    });
  }
}

/**
 * Convierte una asignación recién creada en rol personalizado y guarda su matriz de permisos.
 * La edge function `crear-miembro-equipo` solo acepta operador o supervisor, así que la persona se
 * crea primero como operador y aquí se cambia el rol con `actualizar_asignacion_personal`.
 * Si falla, intenta dejarla inactiva para que no conserve los permisos de operador por accidente.
 */
async function aplicarRolPersonalizado(
    asignacionId: string,
    permisos: PermisosPersonalizados,
): Promise<void> {
  const { error } = await supabase.rpc('actualizar_asignacion_personal', {
    p_asignacion_id: asignacionId,
    p_rol: 'personalizado',
    p_estado: 'activo',
    p_permisos: permisos,
  });
  if (!error) return;

  const { error: errorCierre } = await supabase.rpc('actualizar_asignacion_personal', {
    p_asignacion_id: asignacionId,
    p_rol: 'operador',
    p_estado: 'inactivo',
  });

  throw new UsuariosApiError(
      'desconocido',
      errorCierre
          ? 'La persona se agregó como operador, pero no se pudieron guardar sus permisos. Edítala desde la lista para corregirlo.'
          : 'La persona se agregó, pero no se pudieron guardar sus permisos. Quedó sin acceso: edítala desde la lista para asignárselos.',
      { cause: error },
  );
}

/**
 * Agrega a la persona al parqueadero con la edge function `crear-miembro-equipo`: crea su cuenta
 * de Firebase (con el rol para Supabase), su usuario y su asignación, y le envía el correo para que
 * cree su contraseña. `invitacionEnviada` es false solo si la cuenta es nueva y el correo no salió.
 */
export async function crearUsuario(input: NuevoUsuarioInput): Promise<NuevoUsuarioResultado> {
  const esPersonalizado = input.rol === 'personalizado';
  if (esPersonalizado && (!input.permisos || !tieneAlgunAcceso(input.permisos))) {
    throw new UsuariosApiError('datos_invalidos', MENSAJE_SIN_ACCESO);
  }

  try {
    const resultado = await crearMiembroEquipo({
      correo: input.correo.trim().toLowerCase(),
      nombre: input.nombreCompleto.trim(),
      parqueaderoId: input.parqueaderoId,
      // La edge function solo acepta operador o supervisor: el personalizado se ajusta después.
      rol: esPersonalizado ? 'operador' : input.rol,
    });

    if (esPersonalizado && input.permisos) {
      await aplicarRolPersonalizado(resultado.asignacionId, input.permisos);
    }

    // Si la cuenta ya existía no hay contraseña que crear, así que no hace falta invitación.
    return {
      asignacionId: resultado.asignacionId,
      invitacionEnviada: resultado.correoEnviado || !resultado.creada,
    };
  } catch (error) {
    if (error instanceof UsuariosApiError) throw error;
    if (error instanceof MiembroError) {
      switch (error.status) {
        case 403:
          throw new UsuariosApiError(
              'sin_permiso',
              'Solo el propietario puede gestionar los usuarios del parqueadero.',
              { cause: error },
          );
        case 409:
          throw new UsuariosApiError('asignacion_duplicada', error.message, { cause: error });
        case 400:
          throw new UsuariosApiError('datos_invalidos', 'Revisa los datos ingresados.', {
            cause: error,
          });
        default:
          throw new UsuariosApiError('desconocido', error.message, { cause: error });
      }
    }
    throw new UsuariosApiError('desconocido', 'No se pudo crear el usuario.', { cause: error });
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Una asignación con los datos de la persona (y su matriz de permisos si el rol es personalizado).
 * Devuelve null si no existe o no la puede ver quien consulta.
 */
export async function obtenerAsignacion(
    asignacionId: string,
    parqueaderoId: string,
): Promise<AsignacionConUsuario | null> {
  if (!UUID.test(asignacionId)) return null;

  const { data, error } = await supabase
      .from('asignacion_parqueadero')
      .select(
          'id, usuario_id, parqueadero_id, rol, estado, created_at, usuario ( nombre_completo, correo ), permiso_modulo ( modulo, nivel )',
      )
      .eq('id', asignacionId)
      .eq('parqueadero_id', parqueaderoId)
      .maybeSingle();

  if (error) throw traducirError(error, 'No se pudieron cargar los datos de la persona.');
  if (!data || !esRolPersonal(data.rol) || !esEstadoAsignacion(data.estado)) return null;

  return {
    id: data.id,
    usuarioId: data.usuario_id,
    parqueaderoId: data.parqueadero_id,
    rol: data.rol,
    estado: data.estado,
    creadoEn: data.created_at,
    nombreCompleto: data.usuario?.nombre_completo?.trim() || 'Sin nombre',
    correo: data.usuario?.correo ?? '',
    permisos:
        data.rol === 'personalizado' ? permisosDesdeFilas(data.permiso_modulo ?? []) : undefined,
  };
}

/** Cambia el rol, el estado de acceso y (si es personalizado) los permisos. El propietario no se puede editar. */
export async function actualizarAsignacion(input: ActualizarAsignacionInput): Promise<void> {
  const esPersonalizado = input.rol === 'personalizado';
  if (esPersonalizado && (!input.permisos || !tieneAlgunAcceso(input.permisos))) {
    throw new UsuariosApiError('datos_invalidos', MENSAJE_SIN_ACCESO);
  }

  const { data, error: errorConsulta } = await supabase
      .from('asignacion_parqueadero')
      .select('id')
      .eq('id', input.asignacionId)
      .eq('parqueadero_id', input.parqueaderoId)
      .maybeSingle();

  if (errorConsulta) {
    throw traducirError(errorConsulta, 'No se pudieron verificar los datos de la persona.');
  }
  if (!data) {
    throw new UsuariosApiError('sin_permiso', 'La persona no pertenece a este parqueadero.');
  }

  const { error } = await supabase.rpc('actualizar_asignacion_personal', {
    p_asignacion_id: input.asignacionId,
    p_rol: input.rol,
    p_estado: input.estado,
    p_permisos: esPersonalizado ? (input.permisos ?? null) : null,
  });
  if (error) throw traducirError(error, 'No se pudieron guardar los cambios.');
}