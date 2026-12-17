-- Mathe-Vorabi: Datenbank für Login, XP und Rangliste.
-- Einmal komplett im Supabase SQL Editor ausführen.

-- ---------------------------------------------------------------
-- 1. Kursliste: nur diese E-Mail-Adressen dürfen ein Konto anlegen.
--    Pflege im Table Editor (Tabelle kurs_mitglieder, Spalte email, klein geschrieben).
-- ---------------------------------------------------------------
create table public.kurs_mitglieder (
  email text primary key check (email = lower(trim(email))),
  hinzugefuegt_am timestamptz not null default now()
);
alter table public.kurs_mitglieder enable row level security;
-- Keine Policies und keine Grants: über die App nicht lesbar.

-- ---------------------------------------------------------------
-- 2. Profile, Stand pro Thema, gespielte Runden
-- ---------------------------------------------------------------
create table public.profile (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 24),
  xp integer not null default 0 check (xp >= 0),
  erstellt_am timestamptz not null default now()
);

create table public.themen_stand (
  user_id uuid not null references auth.users (id) on delete cascade,
  thema text not null check (thema in ('efunktion', 'kurvendiskussion', 'geometrie', 'stochastik')),
  runden integer not null default 0,
  richtig integer not null default 0,
  gesamt integer not null default 0,
  beste integer,
  primary key (user_id, thema)
);

create table public.runden (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  thema text not null,
  richtig integer not null,
  gesamt integer not null,
  xp integer not null,
  gespielt_am timestamptz not null default now()
);
create index runden_user_zeit on public.runden (user_id, gespielt_am desc);

alter table public.profile enable row level security;
alter table public.themen_stand enable row level security;
alter table public.runden enable row level security;

-- Alle Angemeldeten sehen die Rangliste (Name und XP aller Profile).
create policy "Angemeldete lesen alle Profile" on public.profile
  for select to authenticated using (true);
-- Jede:r darf nur den eigenen Namen ändern (XP nicht, siehe Grant unten).
create policy "Eigenen Namen ändern" on public.profile
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Eigenen Themenstand lesen" on public.themen_stand
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Eigene Runden lesen" on public.runden
  for select to authenticated using (user_id = (select auth.uid()));

-- Ausdrückliche Grants (neue Supabase-Projekte geben Tabellen nicht mehr automatisch frei).
revoke all on public.profile, public.themen_stand, public.runden, public.kurs_mitglieder from anon, authenticated;
grant select on public.profile, public.themen_stand, public.runden to authenticated;
grant update (name) on public.profile to authenticated;

-- ---------------------------------------------------------------
-- 3. Neues Konto: Kursliste prüfen und Profil anlegen
-- ---------------------------------------------------------------
create or replace function public.neues_konto()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.kurs_mitglieder k where k.email = lower(new.email)) then
    raise exception 'Diese E-Mail steht nicht auf der Kursliste';
  end if;
  insert into public.profile (id, name)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1)), 24)
  );
  return new;
end;
$$;

create trigger neues_konto
  after insert on auth.users
  for each row execute function public.neues_konto();

-- ---------------------------------------------------------------
-- 4. Runde abschließen: der einzige Weg, XP zu bekommen
-- ---------------------------------------------------------------
create or replace function public.runde_abschliessen(p_thema text, p_richtig integer, p_gesamt integer, p_xp integer)
returns table (xp integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  letzte timestamptz;
begin
  if uid is null then
    raise exception 'Nicht angemeldet';
  end if;
  if p_thema not in ('efunktion', 'kurvendiskussion', 'geometrie', 'stochastik') then
    raise exception 'Unbekanntes Thema';
  end if;
  -- Eine Runde hat höchstens 5 Aufgaben, jede richtige bringt 10 oder 15 XP.
  if p_gesamt not between 1 and 5
     or p_richtig not between 0 and p_gesamt
     or p_xp not between p_richtig * 10 and p_richtig * 15 then
    raise exception 'Ungültige Runde';
  end if;
  -- Höchstens eine Runde alle 20 Sekunden.
  select max(r.gespielt_am) into letzte from public.runden r where r.user_id = uid;
  if letzte is not null and letzte > now() - interval '20 seconds' then
    raise exception 'Zu schnell hintereinander';
  end if;

  insert into public.runden (user_id, thema, richtig, gesamt, xp)
  values (uid, p_thema, p_richtig, p_gesamt, p_xp);

  insert into public.themen_stand as t (user_id, thema, runden, richtig, gesamt, beste)
  values (uid, p_thema, 1, p_richtig, p_gesamt, p_richtig)
  on conflict (user_id, thema) do update
    set runden = t.runden + 1,
        richtig = t.richtig + excluded.richtig,
        gesamt = t.gesamt + excluded.gesamt,
        beste = greatest(coalesce(t.beste, 0), excluded.beste);

  return query
    update public.profile p set xp = p.xp + p_xp where p.id = uid returning p.xp;
end;
$$;

revoke execute on function public.runde_abschliessen(text, integer, integer, integer) from public, anon;
grant execute on function public.runde_abschliessen(text, integer, integer, integer) to authenticated;
revoke execute on function public.neues_konto() from public, anon, authenticated;
