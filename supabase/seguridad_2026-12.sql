-- Correr en Supabase > SQL Editor, después de hacer un backup. No borra datos.
begin;

-- 1) Tablas de fiados: sin acceso por la Data API
do $$ declare t record; begin
  for t in select tablename from pg_tables
           where schemaname = 'public' and tablename like 'fiados\_%'
  loop
    execute format('alter table public.%I enable row level security', t.tablename);
    execute format('revoke all on public.%I from anon, authenticated', t.tablename);
  end loop;
end $$;

-- 2) Nadie que no sea admin puede darse admin, fiado o quitarse un baneo
create or replace function public.proteger_perfil()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce(auth.role(), '') not in ('anon', 'authenticated') then return new; end if;
  if exists (select 1 from profiles where id = auth.uid()
             and (is_admin or role in ('admin', 'superadmin'))) then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.is_admin := false; new.can_fiar := false; new.is_banned := false;
    if new.role in ('admin', 'superadmin') then new.role := 'user'; end if;
  elsif new.is_admin is distinct from old.is_admin or new.role is distinct from old.role
     or new.can_fiar is distinct from old.can_fiar or new.is_banned is distinct from old.is_banned then
    raise exception 'No autorizado a cambiar permisos del perfil' using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists proteger_perfil on public.profiles;
create trigger proteger_perfil before insert or update on public.profiles
  for each row execute function public.proteger_perfil();

-- 3) Funciones de fiado
revoke execute on function public.fiado_customer_exists(text) from public, anon, authenticated;
drop function if exists public.fiado_record_purchase(text, text, numeric);

create or replace function public.fiado_record_purchase(
  p_email text, p_description text, p_amount numeric, p_order_id text default null
) returns boolean language plpgsql security definer set search_path = public as $$
declare v_id integer;
begin
  if p_amount is null or p_amount <= 0
     or lower(p_email) is distinct from lower(auth.jwt()->>'email') then
    return false;
  end if;
  select id into v_id from fiados_customers where lower(email) = lower(p_email) limit 1;
  if v_id is null then return false; end if;
  insert into fiados_customer_purchases
    ("customerId", description, amount, paid, "createdByUserId", "createdByName", "storeOrderId")
  values (v_id, p_description, p_amount, false, 'tienda-online', 'Tienda online', p_order_id);
  return true;
end $$;

revoke execute on function public.fiado_record_purchase(text, text, numeric, text) from public, anon;
grant execute on function public.fiado_record_purchase(text, text, numeric, text) to authenticated;

commit;
