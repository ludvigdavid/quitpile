-- Quitpile: the rewards that are the same on every phone. Run all of it once in Supabase, under SQL Editor.
-- Anyone may fetch them, since the app has no accounts. Only someone with the password may change them: the first one that is used becomes the password.
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create table if not exists public.quitpile_rewards (
  one boolean primary key default true check (one),
  codes text not null default '' check (length(codes) <= 60000),
  pass text,
  changed timestamptz not null default now()
);
insert into public.quitpile_rewards default values on conflict do nothing;
alter table public.quitpile_rewards enable row level security;
revoke all on public.quitpile_rewards from public, anon, authenticated;

create or replace function public.quitpile_get() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('codes', codes, 'set', pass is not null) from public.quitpile_rewards;
$$;

create or replace function public.quitpile_put(password text, new_codes text) returns text language plpgsql security definer set search_path = '' as $$
declare had text;
begin
  if length(coalesce(password, '')) < 8 or length(password) > 72 then return 'short'; end if;
  select pass into had from public.quitpile_rewards for update;
  if had is not null and had <> extensions.crypt(password, had) then perform pg_catalog.pg_sleep(1); return 'wrong'; end if;
  update public.quitpile_rewards set codes = coalesce(new_codes, ''), changed = now(), pass = coalesce(had, extensions.crypt(password, extensions.gen_salt('bf', 10))) where one; -- Supabase refuses an update without a where
  return 'ok';
end $$;

revoke all on function public.quitpile_get(), public.quitpile_put(text, text) from public;
grant execute on function public.quitpile_get(), public.quitpile_put(text, text) to anon, authenticated;

notify pgrst, 'reload schema';
