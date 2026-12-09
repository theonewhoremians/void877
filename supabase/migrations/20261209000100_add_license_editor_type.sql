alter table public.licenses
  add column editor_type text not null default 'single'
  check (editor_type in ('single', 'page'));

create or replace function public.activate_license(
  p_access_code text,
  p_device_id text,
  p_editor_type text
)
returns public.licenses
language plpgsql
security definer
set search_path = public
as $$
declare
  v_license public.licenses;
begin
  if coalesce(p_editor_type, '') not in ('single', 'page') then
    raise exception 'INVALID_EDITOR_TYPE';
  end if;

  select * into v_license
  from public.licenses
  where access_code = upper(trim(p_access_code))
    and editor_type = p_editor_type
  for update;

  if not found then raise exception 'LICENSE_NOT_FOUND'; end if;
  if not v_license.active then raise exception 'LICENSE_DISABLED'; end if;
  if v_license.expires_at is not null and v_license.expires_at <= now() then
    raise exception 'LICENSE_EXPIRED';
  end if;
  if v_license.device_id is not null and v_license.device_id <> p_device_id then
    raise exception 'DEVICE_MISMATCH';
  end if;

  if v_license.device_id is null then
    update public.licenses
    set
      device_id = p_device_id,
      activated_at = coalesce(activated_at, now()),
      expires_at = case
        when duration_days is null or duration_days = 0 then null
        else coalesce(expires_at, now() + make_interval(days => duration_days))
      end,
      activation_count = activation_count + 1,
      updated_at = now()
    where id = v_license.id
    returning * into v_license;
  end if;

  return v_license;
end;
$$;

-- Older clients can still activate Single editor keys, but cannot use Page editor keys.
create or replace function public.activate_license(p_access_code text, p_device_id text)
returns public.licenses
language sql
security definer
set search_path = public
as $$
  select public.activate_license(p_access_code, p_device_id, 'single');
$$;

revoke all on function public.activate_license(text, text, text) from public, anon, authenticated;
revoke all on function public.activate_license(text, text) from public, anon, authenticated;
grant execute on function public.activate_license(text, text, text) to service_role;
grant execute on function public.activate_license(text, text) to service_role;
