-- ================= NAL – Datenbank (Supabase) =================
-- Eine Tabelle für alles: Team, Projekte, Aufgaben, Tresor (verschlüsselt).
-- Zugriff NUR für angemeldete Nutzer, deren E-Mail in "members" steht.

create table if not exists public.items (
  kind        text    not null,               -- team | project | task | vault | vault-header
  id          text    not null,
  data        jsonb   not null default '{}'::jsonb,
  updated_at  bigint  not null default 0,     -- Millisekunden, neuere Änderung gewinnt
  updated_by  text,
  deleted     boolean not null default false, -- Grabstein statt echtem Löschen (für Sync)
  primary key (kind, id)
);

create table if not exists public.members (
  email text primary key
);

alter table public.items   enable row level security;
alter table public.members enable row level security;   -- keine Policies: per API weder lesbar noch änderbar

-- Ist der angemeldete Nutzer im Team? (im nicht öffentlichen Schema "private")
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
create or replace function private.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members m
                 where lower(m.email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke all on function private.is_member() from public, anon;
grant execute on function private.is_member() to authenticated;

drop policy if exists items_select on public.items;
drop policy if exists items_insert on public.items;
drop policy if exists items_update on public.items;
create policy items_select on public.items for select to authenticated using ((select private.is_member()));
create policy items_insert on public.items for insert to authenticated with check ((select private.is_member()));
create policy items_update on public.items for update to authenticated using ((select private.is_member())) with check ((select private.is_member()));
-- Kein DELETE: gelöscht wird über deleted = true

-- Ältere Änderungen dürfen neuere nie überschreiben; der Tresor-Kopf (Salt) ist unveränderlich
create or replace function public.items_guard() returns trigger language plpgsql as $$
begin
  if old.kind = 'vault-header' then return null; end if;
  if new.updated_at < old.updated_at then return null; end if;
  return new;
end $$;
drop trigger if exists items_guard on public.items;
create trigger items_guard before update on public.items for each row execute function public.items_guard();

-- Registrieren dürfen sich nur Team-E-Mails
create or replace function public.only_team_signup() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.members m where lower(m.email) = lower(new.email)) then
    raise exception 'Diese E-Mail ist nicht für das Team-Portal freigeschaltet.';
  end if;
  return new;
end $$;
revoke all on function public.only_team_signup() from public, anon, authenticated;
drop trigger if exists only_team_signup on auth.users;
create trigger only_team_signup before insert on auth.users for each row execute function public.only_team_signup();

-- Echtzeit-Änderungen an alle Geräte
do $$ begin
  alter publication supabase_realtime add table public.items;
exception when duplicate_object then null; end $$;

-- Team-Mitglieder (Login-E-Mails):
-- insert into public.members(email) values ('luca@…'), ('niklas@…'), ('alex@…') on conflict do nothing;

-- Härtung (16.12.2026): keine Tabellenrechte für nicht angemeldete Besucher,
-- angemeldete nur lesen/anlegen/ändern; members gar nicht über die API erreichbar.
revoke all on table public.items   from anon;
revoke all on table public.members from anon, authenticated;
revoke all on table public.items from authenticated;
grant select, insert, update on table public.items to authenticated;
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on functions from anon;
alter table public.items add constraint items_size check (pg_column_size(data) < 2000000 and length(id) <= 80 and kind in ('team','project','task','event','msg','note','file','seen','config','idea','vote','vault','vault-header'));

-- Chat & Datei-Anhänge (19.12.2026): privater Speicher, nur Teammitglieder dürfen lesen/hochladen/löschen
insert into storage.buckets (id, name, public, file_size_limit) values ('nal-files', 'nal-files', false, 26214400)
on conflict (id) do update set public = false, file_size_limit = 26214400;
create policy nal_files_select on storage.objects for select to authenticated using (bucket_id = 'nal-files' and (select private.is_member()));
create policy nal_files_insert on storage.objects for insert to authenticated with check (bucket_id = 'nal-files' and (select private.is_member()));
create policy nal_files_delete on storage.objects for delete to authenticated using (bucket_id = 'nal-files' and (select private.is_member()));

-- Push-Benachrichtigungen (21.12.2026): Abos pro Gerät, Auslöser -> Edge Function "nal-push"
-- (vollständige Definition siehe Migration "nal_push"; Funktion: supabase/functions/nal-push/index.ts)
-- Tabellen: public.push_subs (RLS: nur eigene E-Mail), private.push_config (Server-Geheimnis + VAPID, nur Server)
-- Auslöser: items_push -> private.push_hook() bei neuer Chat-Nachricht oder neu zugeteilter Aufgabe
