-- F-17 (UNI-63) y UNI-106: editar el rol y el estado de acceso de una asignacion del personal.
-- Alcance MVP, por ratificar con D-ER3-12 (UNI-15): rol operador o supervisor, y estado activo o inactivo.
-- El propietario no se edita. Solo se toca la asignacion de ese parqueadero (R-03, RN-10).

CREATE OR REPLACE FUNCTION public.actualizar_asignacion_personal(
  p_asignacion_id uuid,
  p_rol text,
  p_estado text
)
  RETURNS void
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
declare
  v_parqueadero_id uuid;
  v_rol_actual text;
begin
  select a.parqueadero_id, a.rol
    into v_parqueadero_id, v_rol_actual
  from public.asignacion_parqueadero a
  where a.id = p_asignacion_id;

  -- Si no existe o no es del propietario que llama, la respuesta es la misma: no revela si el id existe.
  if v_parqueadero_id is null or not (select public.es_propietario_de(v_parqueadero_id)) then
    raise exception 'Solo el propietario puede gestionar el personal' using errcode = '42501';
  end if;

  -- Con esto tambien se evita dejar un parqueadero sin propietario activo.
  if v_rol_actual = 'propietario' then
    raise exception 'propietario_no_editable' using errcode = 'P0001';
  end if;

  if p_rol is null or p_rol not in ('operador', 'supervisor') then
    raise exception 'Rol no permitido' using errcode = '22023';
  end if;

  if p_estado is null or p_estado not in ('activo', 'inactivo') then
    raise exception 'Estado no permitido' using errcode = '22023';
  end if;

  update public.asignacion_parqueadero
  set rol = p_rol, estado = p_estado
  where id = p_asignacion_id;
end;
$function$;

REVOKE ALL ON FUNCTION public.actualizar_asignacion_personal(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.actualizar_asignacion_personal(uuid, text, text) TO authenticated, service_role;