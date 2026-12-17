-- Mathe-Vorabi, Teil 2: Streaks, Profilbilder, Nachrichten.
-- Läuft NACH schema.sql. Einmal komplett im Supabase SQL Editor ausführen.
-- Das Skript ändert keine bestehenden Daten und kann gefahrlos erneut laufen.

-- ---------------------------------------------------------------
-- 1. Profil: Streak und Profilbild
-- ---------------------------------------------------------------
alter table public.profile
  add column if not exists streak integer not null default 0 check (streak >= 0),
  add column if not exists laengste_streak integer not null default 0 check (laengste_streak >= 0),
  add column if not exists letzter_lerntag date,
  add column if not exists avatar_pfad text;

-- Das Bild muss im eigenen Ordner liegen: "<user-id>/<dateiname>".
alter table public.profile drop constraint if exists profile_avatar_pfad_check;
alter table public.profile add constraint profile_avatar_pfad_check
  check (avatar_pfad is null or avatar_pfad ~ ('^' || id::text || '/[A-Za-z0-9._-]{1,64}$'));

-- Jede:r darf Namen und Profilbild ändern, aber nicht XP oder Streak.
revoke update on public.profile from authenticated;
grant update (name, avatar_pfad) on public.profile to authenticated;

-- ---------------------------------------------------------------
-- 2. Lerntage: XP und Runden pro Tag (deutsche Zeit)
-- ---------------------------------------------------------------
create table if not exists public.lerntage (
  user_id uuid not null references auth.users (id) on delete cascade,
  tag date not null,
  xp integer not null default 0,
  runden integer not null default 0,
  primary key (user_id, tag)
);
alter table public.lerntage enable row level security;
drop policy if exists "Eigene Lerntage lesen" on public.lerntage;
create policy "Eigene Lerntage lesen" on public.lerntage
  for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.lerntage from anon, authenticated;
grant select on public.lerntage to authenticated;

-- Nach jeder gespeicherten Runde: Streak und Lerntag fortschreiben.
-- Läuft als Trigger, damit runde_abschliessen unverändert bleiben kann.
create or replace function public.streak_nach_runde()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  heute date := (now() at time zone 'Europe/Berlin')::date;
  letzter date;
begin
  select p.letzter_lerntag into letzter from public.profile p where p.id = new.user_id for update;

  update public.profile p set
    streak = case
      when letzter = heute then p.streak
      when letzter = heute - 1 then p.streak + 1
      else 1
    end,
    letzter_lerntag = heute
  where p.id = new.user_id;
  update public.profile p set laengste_streak = greatest(p.laengste_streak, p.streak) where p.id = new.user_id;

  insert into public.lerntage as l (user_id, tag, xp, runden)
  values (new.user_id, heute, new.xp, 1)
  on conflict (user_id, tag) do update
    set xp = l.xp + excluded.xp, runden = l.runden + 1;
  return new;
end;
$$;
revoke execute on function public.streak_nach_runde() from public, anon, authenticated;

drop trigger if exists streak_nach_runde on public.runden;
create trigger streak_nach_runde
  after insert on public.runden
  for each row execute function public.streak_nach_runde();

-- ---------------------------------------------------------------
-- 3. Nachrichten (DMs), auch mit geteilter Aufgabe
-- ---------------------------------------------------------------
create table if not exists public.nachrichten (
  id bigint generated always as identity primary key,
  von uuid not null default auth.uid() references public.profile (id) on delete cascade,
  an uuid not null references public.profile (id) on delete cascade,
  text text check (text is null or char_length(trim(text)) between 1 and 1000),
  aufgabe jsonb check (aufgabe is null or (jsonb_typeof(aufgabe) = 'object' and pg_column_size(aufgabe) <= 8000)),
  gesendet_am timestamptz not null default now(),
  gelesen_am timestamptz,
  check (von <> an),
  check (text is not null or aufgabe is not null)
);
create index if not exists nachrichten_an on public.nachrichten (an, gesendet_am desc);
create index if not exists nachrichten_von on public.nachrichten (von, gesendet_am desc);

alter table public.nachrichten enable row level security;
drop policy if exists "Eigene Nachrichten lesen" on public.nachrichten;
create policy "Eigene Nachrichten lesen" on public.nachrichten
  for select to authenticated using (von = (select auth.uid()) or an = (select auth.uid()));
drop policy if exists "Als ich selbst schreiben" on public.nachrichten;
create policy "Als ich selbst schreiben" on public.nachrichten
  for insert to authenticated with check (von = (select auth.uid()));

revoke all on public.nachrichten from anon, authenticated;
grant select on public.nachrichten to authenticated;
grant insert (an, text, aufgabe) on public.nachrichten to authenticated;

-- Schutz vor Spam: höchstens 20 Nachrichten pro Minute.
create or replace function public.nachrichten_bremse()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.nachrichten n
      where n.von = new.von and n.gesendet_am > now() - interval '1 minute') >= 20 then
    raise exception 'Zu viele Nachrichten';
  end if;
  return new;
end;
$$;
revoke execute on function public.nachrichten_bremse() from public, anon, authenticated;
drop trigger if exists nachrichten_bremse on public.nachrichten;
create trigger nachrichten_bremse
  before insert on public.nachrichten
  for each row execute function public.nachrichten_bremse();

-- Alle Nachrichten von einer Person als gelesen markieren.
create or replace function public.als_gelesen_markieren(p_von uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.nachrichten n set gelesen_am = now()
  where n.an = auth.uid() and n.von = p_von and n.gelesen_am is null;
$$;
revoke execute on function public.als_gelesen_markieren(uuid) from public, anon;
grant execute on function public.als_gelesen_markieren(uuid) to authenticated;

-- Live-Updates für neue Nachrichten (Supabase Realtime beachtet die Policies oben).
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'nachrichten'
  ) then
    alter publication supabase_realtime add table public.nachrichten;
  end if;
end;
$$;

-- ---------------------------------------------------------------
-- 4. Speicher für Profilbilder
--    Öffentlich lesbar über eine zufällige Adresse, höchstens 512 KB,
--    hochladen und löschen nur im eigenen Ordner.
-- ---------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profilbilder', 'profilbilder', true, 524288, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Profilbild lesen" on storage.objects;
create policy "Profilbild lesen" on storage.objects
  for select to authenticated
  using (bucket_id = 'profilbilder' and (storage.foldername(name))[1] = (select auth.uid()::text));
drop policy if exists "Profilbild hochladen" on storage.objects;
create policy "Profilbild hochladen" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'profilbilder' and (storage.foldername(name))[1] = (select auth.uid()::text));
drop policy if exists "Profilbild löschen" on storage.objects;
create policy "Profilbild löschen" on storage.objects
  for delete to authenticated
  using (bucket_id = 'profilbilder' and (storage.foldername(name))[1] = (select auth.uid()::text));
