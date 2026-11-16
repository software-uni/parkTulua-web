-- UNI-97, UNI-98 y UNI-99: privilegios y políticas de public.servicio.
-- Versiona lo que ya existe en la base. Idempotente: se puede volver a correr.

-- Privilegios por columna. RLS decide qué filas; el GRANT decide qué operaciones y columnas.
-- No hay DELETE a propósito: los servicios se desactivan, no se borran.
grant insert (parqueadero_id, nombre, precio, duracion_estimada_min, activo)
  on public.servicio to authenticated;
grant update (nombre, precio, duracion_estimada_min, activo)
  on public.servicio to authenticated;

-- Lectura: servicio_lectura (USING activo) se mantiene para el conductor.
-- El propietario ve además los servicios inactivos de su parqueadero.
drop policy if exists servicio_select_equipo on public.servicio;
create policy servicio_select_equipo on public.servicio
  for select to authenticated
  using ((select es_propietario_de(servicio.parqueadero_id)));

drop policy if exists servicio_insert_propietario on public.servicio;
create policy servicio_insert_propietario on public.servicio
  for insert to authenticated
  with check ((select es_propietario_de(parqueadero_id)));

drop policy if exists servicio_update_propietario on public.servicio;
create policy servicio_update_propietario on public.servicio
  for update to authenticated
  using ((select es_propietario_de(servicio.parqueadero_id)))
  with check ((select es_propietario_de(servicio.parqueadero_id)));
