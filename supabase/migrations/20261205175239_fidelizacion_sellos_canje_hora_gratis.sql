-- UNI-142 (B-5) · Fidelización: configuración, sellos derivados y canje de hora gratis.
--
-- Decisión UNI-135: 5 sellos = 1 hora gratis por parqueadero. Un sello es una estancia
-- finalizada de la cuenta, en ese parqueadero, de al menos `duracion_minima_min` minutos
-- (derivado de `estancia`, no hay tabla de ganancias). Solo cuentas, solo en reservas.
-- Si el descuento cubre todas las horas, la reserva se crea `confirmada` sin PAGO
-- (pago.monto debe ser > 0). Cancelar o vencer la reserva libera el canje.
--
-- Esta migración es idempotente: la base compartida ya la tiene aplicada.

-- ---------------------------------------------------------------------------
-- Tablas
-- ---------------------------------------------------------------------------
create table if not exists public.fidelizacion_config (
  parqueadero_id      uuid primary key references public.parqueadero (id) on delete cascade,
  sellos_requeridos   integer not null default 5 check (sellos_requeridos > 0),
  horas_recompensa    integer not null default 1 check (horas_recompensa > 0),
  duracion_minima_min integer not null default 30 check (duracion_minima_min >= 0),
  activo              boolean not null default true,
  created_at          timestamptz not null default now()
);

create table if not exists public.canje_sellos (
  id                uuid primary key default gen_random_uuid(),
  usuario_id        uuid not null references public.usuario (id),
  parqueadero_id    uuid not null references public.parqueadero (id),
  reserva_id        uuid not null unique references public.reserva (id),
  sellos_consumidos integer not null check (sellos_consumidos > 0),
  horas_gratis      integer not null check (horas_gratis > 0),
  estado            text not null default 'aplicado'
                      check (estado in ('aplicado', 'liberado')),
  created_at        timestamptz not null default now(),
  liberado_en       timestamptz,
  constraint canje_liberacion_coherente
    check ((estado = 'liberado') = (liberado_en is not null))
);

-- ---------------------------------------------------------------------------
-- Permisos y RLS: nada para el rol anónimo; el usuario solo ve sus propios canjes.
-- Las escrituras ocurren solo dentro de funciones SECURITY DEFINER.
-- ---------------------------------------------------------------------------
alter table public.fidelizacion_config enable row level security;
alter table public.canje_sellos enable row level security;

revoke all on public.fidelizacion_config from public, anon, authenticated;
revoke all on public.canje_sellos from public, anon, authenticated;
grant select on public.fidelizacion_config to authenticated;
grant select on public.canje_sellos to authenticated;

drop policy if exists fidelizacion_config_select on public.fidelizacion_config;
create policy fidelizacion_config_select on public.fidelizacion_config
  for select to authenticated using (true);

drop policy if exists canje_sellos_select on public.canje_sellos;
create policy canje_sellos_select on public.canje_sellos
  for select to authenticated
  using (usuario_id = (select public.usuario_actual_id()));

-- ---------------------------------------------------------------------------
-- Funciones internas (schema privado)
-- ---------------------------------------------------------------------------
create or replace function privado.config_fidelizacion(p_parqueadero_id uuid)
returns table (sellos_requeridos integer, horas_recompensa integer,
               duracion_minima_min integer, activo boolean)
language sql stable security definer set search_path to ''
as $function$
  select coalesce(c.sellos_requeridos, 5), coalesce(c.horas_recompensa, 1),
         coalesce(c.duracion_minima_min, 30), coalesce(c.activo, true)
    from (select 1) x
    left join public.fidelizacion_config c on c.parqueadero_id = p_parqueadero_id
$function$;

create or replace function privado.sellos_saldo(p_usuario_id uuid, p_parqueadero_id uuid)
returns table (ganados integer, consumidos integer)
language sql stable security definer set search_path to ''
as $function$
  select
    (select count(*)::integer
       from public.estancia e, privado.config_fidelizacion(p_parqueadero_id) cf
      where e.usuario_id = p_usuario_id and e.parqueadero_id = p_parqueadero_id
        and e.estado = 'finalizada'
        and e.hora_salida - e.hora_entrada >= make_interval(mins => cf.duracion_minima_min)),
    (select coalesce(sum(c.sellos_consumidos), 0)::integer
       from public.canje_sellos c
      where c.usuario_id = p_usuario_id and c.parqueadero_id = p_parqueadero_id
        and c.estado = 'aplicado')
$function$;

revoke all on function privado.config_fidelizacion(uuid) from public, anon, authenticated;
revoke all on function privado.sellos_saldo(uuid, uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Consulta de sellos para la app
-- ---------------------------------------------------------------------------
create or replace function public.saldo_sellos(p_parqueadero_id uuid)
returns jsonb
language plpgsql stable security definer set search_path to ''
as $function$
declare
  v_usuario uuid := public.usuario_actual_id();
  v_cfg record;
  v_s record;
begin
  if v_usuario is null then
    raise exception 'No autenticado' using errcode = '28000';
  end if;
  select * into v_cfg from privado.config_fidelizacion(p_parqueadero_id);
  select * into v_s from privado.sellos_saldo(v_usuario, p_parqueadero_id);
  return jsonb_build_object(
    'parqueadero_id', p_parqueadero_id,
    'programa_activo', v_cfg.activo,
    'sellos_requeridos', v_cfg.sellos_requeridos,
    'horas_recompensa', v_cfg.horas_recompensa,
    'ganados', v_s.ganados,
    'consumidos', v_s.consumidos,
    'saldo', v_s.ganados - v_s.consumidos,
    'recompensa_disponible', v_cfg.activo and (v_s.ganados - v_s.consumidos) >= v_cfg.sellos_requeridos);
end;
$function$;

create or replace function public.mis_sellos()
returns jsonb
language plpgsql stable security definer set search_path to ''
as $function$
declare
  v_usuario uuid := public.usuario_actual_id();
  v_res jsonb;
begin
  if v_usuario is null then
    raise exception 'No autenticado' using errcode = '28000';
  end if;
  select coalesce(jsonb_agg(public.saldo_sellos(t.parqueadero_id) || jsonb_build_object('parqueadero_nombre', p.nombre)
                            order by p.nombre), '[]'::jsonb)
    into v_res
    from (select e.parqueadero_id from public.estancia e where e.usuario_id = v_usuario
          union select c.parqueadero_id from public.canje_sellos c where c.usuario_id = v_usuario) t
    join public.parqueadero p on p.id = t.parqueadero_id;
  return v_res;
end;
$function$;

revoke all on function public.saldo_sellos(uuid) from public, anon;
revoke all on function public.mis_sellos() from public, anon;
grant execute on function public.saldo_sellos(uuid) to authenticated;
grant execute on function public.mis_sellos() to authenticated;

-- ---------------------------------------------------------------------------
-- crear_reserva: nuevo parámetro p_usar_hora_gratis (por defecto false, no rompe a los clientes actuales)
-- ---------------------------------------------------------------------------
drop function if exists public.crear_reserva(uuid, uuid, integer, integer);

create or replace function public.crear_reserva(
  p_parqueadero_id uuid, p_vehiculo_id uuid, p_duracion_estimada_min integer,
  p_minutos_para_llegar integer default 30, p_usar_hora_gratis boolean default false)
returns jsonb
language plpgsql security definer set search_path to ''
as $function$
declare
  v_usuario    uuid;
  v_tipo       uuid;
  v_capacidad  integer;
  v_cupos      integer;
  v_activo     boolean;
  v_reservados integer;
  v_ocupados   integer;
  v_reserva_id uuid;
  v_vence_en   timestamptz;
  v_codigo_id  uuid;
  v_cfg        record;
  v_s          record;
  v_horas      integer;
  v_horas_gratis integer := 0;
  v_estado     text := 'pendiente';
begin
  v_usuario := public.usuario_actual_id();
  if v_usuario is null then
    raise exception 'No autenticado' using errcode = '28000';
  end if;
  if p_duracion_estimada_min is null or p_duracion_estimada_min not between 1 and 1440 then
    raise exception 'Duración estimada no válida' using errcode = '22023';
  end if;
  if p_minutos_para_llegar is null or p_minutos_para_llegar not between 5 and 120 then
    raise exception 'El tiempo para llegar debe estar entre 5 y 120 minutos' using errcode = '22023';
  end if;
  if not exists (select 1 from public.usuario_vehiculo uv
                 where uv.usuario_id = v_usuario and uv.vehiculo_id = p_vehiculo_id and uv.activo) then
    raise exception 'Vehículo no encontrado' using errcode = 'P0002';
  end if;

  select v.tipo_vehiculo_id into v_tipo from public.vehiculo v where v.id = p_vehiculo_id;

  select ptv.capacidad, ptv.cupos_reservables, ptv.activo into v_capacidad, v_cupos, v_activo
  from public.parqueadero_tipo_vehiculo ptv
  where ptv.parqueadero_id = p_parqueadero_id and ptv.tipo_vehiculo_id = v_tipo
  for update;
  if not found or not v_activo then
    raise exception 'El parqueadero no admite este tipo de vehículo' using errcode = '23514';
  end if;

  if exists (select 1 from public.reserva r
             where r.vehiculo_id = p_vehiculo_id and r.parqueadero_id = p_parqueadero_id
               and r.estado in ('pendiente', 'confirmada')) then
    raise exception 'Ya tienes una reserva activa con este vehículo en este parqueadero' using errcode = '23505';
  end if;
  if exists (select 1 from public.estancia e
             where e.vehiculo_id = p_vehiculo_id and e.parqueadero_id = p_parqueadero_id and e.estado = 'en_curso') then
    raise exception 'Este vehículo ya está dentro del parqueadero' using errcode = '23505';
  end if;

  select count(*) into v_reservados from public.reserva r join public.vehiculo v on v.id = r.vehiculo_id
  where r.parqueadero_id = p_parqueadero_id and v.tipo_vehiculo_id = v_tipo and r.estado in ('pendiente', 'confirmada');
  select count(*) into v_ocupados from public.estancia e join public.vehiculo v on v.id = e.vehiculo_id
  where e.parqueadero_id = p_parqueadero_id and v.tipo_vehiculo_id = v_tipo and e.estado = 'en_curso';

  if v_reservados >= v_cupos or v_reservados + v_ocupados >= v_capacidad then
    raise exception 'No hay cupos disponibles' using errcode = 'P0001';
  end if;

  if p_usar_hora_gratis then
    -- Bloqueo por usuario y parqueadero: dos reservas simultáneas no gastan los mismos sellos.
    perform pg_advisory_xact_lock(hashtextextended(v_usuario::text || ':' || p_parqueadero_id::text, 0));
    select * into v_cfg from privado.config_fidelizacion(p_parqueadero_id);
    if not v_cfg.activo then
      raise exception 'El parqueadero no tiene programa de sellos activo' using errcode = '23514';
    end if;
    select * into v_s from privado.sellos_saldo(v_usuario, p_parqueadero_id);
    if v_s.ganados - v_s.consumidos < v_cfg.sellos_requeridos then
      raise exception 'Sellos insuficientes para canjear la hora gratis' using errcode = '23514';
    end if;
    v_horas := ceil(p_duracion_estimada_min / 60.0)::integer;
    v_horas_gratis := least(v_cfg.horas_recompensa, v_horas);
    -- Si el descuento cubre todo, no hay PAGO (RF-09.4 exige monto > 0): se confirma directamente.
    if v_horas_gratis >= v_horas then
      v_estado := 'confirmada';
    end if;
  end if;

  v_vence_en := now() + make_interval(mins => p_minutos_para_llegar);
  v_codigo_id := privado.nuevo_codigo_ingreso(p_parqueadero_id);

  insert into public.reserva (parqueadero_id, vehiculo_id, usuario_id, estado, duracion_estimada_min, vence_en)
  values (p_parqueadero_id, p_vehiculo_id, v_usuario, v_estado, p_duracion_estimada_min, v_vence_en)
  returning id into v_reserva_id;

  if p_usar_hora_gratis then
    insert into public.canje_sellos (usuario_id, parqueadero_id, reserva_id, sellos_consumidos, horas_gratis)
    values (v_usuario, p_parqueadero_id, v_reserva_id, v_cfg.sellos_requeridos, v_horas_gratis);
  end if;

  insert into public.codigo_verificacion
    (id, parqueadero_id, proposito, reserva_id, estado, verificador_hash, activado_en, expira_en)
  values
    (v_codigo_id, p_parqueadero_id, 'ingreso', v_reserva_id, 'activo',
     privado.huella(privado.token_qr(v_codigo_id), v_codigo_id),
     now(), v_vence_en + public.reserva_tolerancia_vencimiento());

  return jsonb_build_object('reserva_id', v_reserva_id, 'vence_en', v_vence_en,
                            'qr', v_codigo_id::text || '.' || privado.token_qr(v_codigo_id),
                            'codigo_manual', privado.codigo_manual(v_codigo_id),
                            'estado', v_estado, 'horas_gratis', v_horas_gratis);
end;
$function$;

revoke all on function public.crear_reserva(uuid, uuid, integer, integer, boolean) from public, anon;
grant execute on function public.crear_reserva(uuid, uuid, integer, integer, boolean) to authenticated;

-- ---------------------------------------------------------------------------
-- calcular_monto_reserva: descuenta las horas gratis del canje aplicado
-- ---------------------------------------------------------------------------
create or replace function public.calcular_monto_reserva(p_reserva_id uuid)
returns jsonb
language plpgsql stable security definer set search_path to ''
as $function$
declare
  v_uid text := auth.jwt() ->> 'sub';
  v_usuario uuid;
  r record;
  v_tarifa numeric;
  v_horas integer;
  v_gratis integer;
  v_cobradas integer;
begin
  if v_uid is null then
    raise exception 'No autenticado' using errcode = '28000';
  end if;
  v_usuario := public.usuario_actual_id();

  select re.id, re.usuario_id, re.sesion_anonima_uid, re.estado, re.vence_en,
         re.duracion_estimada_min, re.parqueadero_id, ve.tipo_vehiculo_id
    into r
    from public.reserva re
    join public.vehiculo ve on ve.id = re.vehiculo_id
   where re.id = p_reserva_id;

  if not found
     or not ((v_usuario is not null and r.usuario_id = v_usuario) or r.sesion_anonima_uid = v_uid) then
    raise exception 'Reserva no encontrada' using errcode = 'P0002';
  end if;
  if r.estado <> 'pendiente' then
    raise exception 'La reserva no admite pago (estado: %)', r.estado using errcode = '23514';
  end if;
  if now() > r.vence_en + public.reserva_tolerancia_vencimiento() - interval '2 minutes' then
    raise exception 'La reserva está por vencer' using errcode = '23514';
  end if;

  select ptv.tarifa_hora into v_tarifa
    from public.parqueadero_tipo_vehiculo ptv
   where ptv.parqueadero_id = r.parqueadero_id
     and ptv.tipo_vehiculo_id = r.tipo_vehiculo_id;
  if v_tarifa is null or v_tarifa <= 0 then
    raise exception 'El parqueadero no tiene tarifa para este tipo de vehículo' using errcode = '23514';
  end if;

  v_horas := ceil(r.duracion_estimada_min / 60.0)::integer;
  select coalesce(sum(c.horas_gratis), 0)::integer into v_gratis
    from public.canje_sellos c where c.reserva_id = r.id and c.estado = 'aplicado';
  v_cobradas := greatest(v_horas - v_gratis, 0);

  return jsonb_build_object(
    'reserva_id', r.id, 'parqueadero_id', r.parqueadero_id,
    'horas', v_horas, 'horas_gratis', v_gratis, 'horas_cobradas', v_cobradas,
    'tarifa_hora', v_tarifa,
    'monto_sin_descuento', v_horas * v_tarifa,
    'monto', v_cobradas * v_tarifa, 'moneda', 'COP');
end;
$function$;

-- ---------------------------------------------------------------------------
-- cancelar_reserva y reservas_vencer: liberan el canje
-- ---------------------------------------------------------------------------
create or replace function public.cancelar_reserva(p_reserva_id uuid)
returns table (id uuid, estado text, cancelada_en timestamptz)
language plpgsql security definer set search_path to ''
as $function$
declare
  v_uid text := auth.jwt() ->> 'sub';
  v_usuario uuid;
  v_dueno uuid; v_sesion text; v_estado text;
begin
  if v_uid is null then raise exception 'No autenticado' using errcode = '28000'; end if;
  v_usuario := public.usuario_actual_id();
  select r.usuario_id, r.sesion_anonima_uid, r.estado into v_dueno, v_sesion, v_estado
  from public.reserva r where r.id = p_reserva_id for update;
  if not found or not ((v_usuario is not null and v_dueno = v_usuario) or v_sesion = v_uid) then
    raise exception 'Reserva no encontrada' using errcode = 'P0002';
  end if;
  if v_estado not in ('pendiente', 'confirmada') then
    raise exception 'La reserva ya no se puede cancelar (estado: %)', v_estado using errcode = '23514';
  end if;
  update public.reserva r
     set estado = 'cancelada', cancelada_en = now(), cancelada_por_usuario_id = v_usuario
   where r.id = p_reserva_id;
  update public.codigo_verificacion c set estado = 'revocado'
   where c.reserva_id = p_reserva_id and c.proposito = 'ingreso' and c.estado in ('generado', 'activo');
  update public.canje_sellos cs set estado = 'liberado', liberado_en = now()
   where cs.reserva_id = p_reserva_id and cs.estado = 'aplicado';
  return query select r.id, r.estado, r.cancelada_en from public.reserva r where r.id = p_reserva_id;
end;
$function$;

create or replace function public.reservas_vencer()
returns integer
language plpgsql security definer set search_path to ''
as $function$
declare
  v_ids uuid[];
begin
  with vencidas as (
    update public.reserva r
       set estado = 'vencida'
     where r.estado in ('pendiente', 'confirmada')
       and r.vence_en + public.reserva_tolerancia_vencimiento() < now()
    returning r.id
  )
  select coalesce(array_agg(id), '{}') into v_ids from vencidas;

  if cardinality(v_ids) > 0 then
    update public.codigo_verificacion c
       set estado = 'expirado'
     where c.reserva_id = any (v_ids)
       and c.proposito = 'ingreso'
       and c.estado in ('generado', 'activo');
    update public.canje_sellos cs
       set estado = 'liberado', liberado_en = now()
     where cs.reserva_id = any (v_ids) and cs.estado = 'aplicado';
  end if;

  return cardinality(v_ids);
end;
$function$;
