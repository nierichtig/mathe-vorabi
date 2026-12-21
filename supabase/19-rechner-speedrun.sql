-- Mathe-Vorabi, Teil 19: Speedrun im eigenen Taschenrechner (js/rechner-app.js, Route #rechner-speedrun).
-- Läuft nach schema.sql und 02-sozial.sql. Eigene Namen (rechner_…), damit nichts mit 17-speedrun.sql kollidiert. Einmal komplett im Supabase SQL Editor ausführen.
-- Es löscht nichts und darf mehrfach laufen.
--
-- Neu:
--   rechner_speedrun       jede gelaufene Runde: Bereich, Zeit (mit Strafsekunden), Fehler, Übersprungene
--   rechner_speedrun_eintragen    speichert eine Runde, gibt XP (3 pro gelöster Aufgabe) und den Platz im Kurs zurück
--   rechner_speedrun_bestenliste  Bestzeit pro Person in einem Bereich, schnellste zuerst

create table if not exists public.rechner_speedrun (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  modus text not null check (modus in ('mix', 'analysis', 'integral', 'stochastik', 'geometrie')),
  zeit_ms integer not null check (zeit_ms between 20000 and 3600000),
  fehler integer not null default 0 check (fehler between 0 and 500),
  uebersprungen integer not null default 0 check (uebersprungen between 0 and 10),
  gespielt_am timestamptz not null default now()
);
create index if not exists rechner_speedrun_modus_zeit on public.rechner_speedrun (modus, zeit_ms);
create index if not exists rechner_speedrun_user on public.rechner_speedrun (user_id, gespielt_am desc);
alter table public.rechner_speedrun enable row level security;
revoke all on public.rechner_speedrun from anon, authenticated;

-- ---------------------------------------------------------------
-- Runde speichern
-- ---------------------------------------------------------------
create or replace function public.rechner_speedrun_eintragen(p_modus text, p_zeit_ms integer, p_fehler integer, p_uebersprungen integer)
returns table (platz integer, bestzeit integer, xp integer, xp_dazu integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  letzte timestamptz;
  geloest integer;
  dazu integer;
  thema text;
  beste integer;
  rang integer;
  neu_xp integer;
begin
  if uid is null then
    raise exception 'Nicht angemeldet';
  end if;
  if p_modus not in ('mix', 'analysis', 'integral', 'stochastik', 'geometrie') then
    raise exception 'Unbekannter Bereich';
  end if;
  -- 10 Aufgaben: unter 20 Sekunden ist nicht möglich
  if p_zeit_ms not between 20000 and 3600000
     or p_fehler not between 0 and 500
     or p_uebersprungen not between 0 and 10 then
    raise exception 'Ungültige Runde';
  end if;
  -- Höchstens ein Speedrun alle 30 Sekunden
  select max(s.gespielt_am) into letzte from public.rechner_speedrun s where s.user_id = uid;
  if letzte is not null and letzte > now() - interval '30 seconds' then
    raise exception 'Zu schnell hintereinander';
  end if;

  insert into public.rechner_speedrun (user_id, modus, zeit_ms, fehler, uebersprungen)
  values (uid, p_modus, p_zeit_ms, p_fehler, p_uebersprungen);

  -- XP und Streak wie bei einer Trainingsrunde: über die Tabelle runden
  geloest := 10 - p_uebersprungen;
  dazu := geloest * 3;
  thema := case p_modus
    when 'stochastik' then 'stochastik'
    when 'geometrie' then 'geometrie'
    when 'integral' then 'efunktion'
    else 'kurvendiskussion' end;
  insert into public.runden (user_id, thema, richtig, gesamt, xp)
  values (uid, thema, geloest, 10, dazu);
  update public.profile p set xp = p.xp + dazu where p.id = uid returning p.xp into neu_xp;

  select min(s.zeit_ms) into beste from public.rechner_speedrun s where s.user_id = uid and s.modus = p_modus;
  select count(*) + 1 into rang
  from (
    select s.user_id, min(s.zeit_ms) as z
    from public.rechner_speedrun s
    join public.profile pr on pr.id = s.user_id
    where s.modus = p_modus
    group by s.user_id
  ) b
  where b.z < beste;

  return query select rang, beste, neu_xp, dazu;
end;
$$;

-- ---------------------------------------------------------------
-- Bestenliste: beste Zeit pro Person
-- ---------------------------------------------------------------
create or replace function public.rechner_speedrun_bestenliste(p_modus text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', b.user_id, 'name', p.name, 'avatar_pfad', p.avatar_pfad,
    'zeit_ms', b.zeit_ms, 'fehler', b.fehler, 'am', b.gespielt_am
  ) order by b.zeit_ms, b.gespielt_am), '[]'::jsonb)
  from (
    select distinct on (s.user_id) s.user_id, s.zeit_ms, s.fehler, s.gespielt_am
    from public.rechner_speedrun s
    where s.modus = p_modus
    order by s.user_id, s.zeit_ms, s.gespielt_am
  ) b
  join public.profile p on p.id = b.user_id
  where auth.uid() is not null;
$$;

revoke execute on function public.rechner_speedrun_eintragen(text, integer, integer, integer) from public, anon;
grant execute on function public.rechner_speedrun_eintragen(text, integer, integer, integer) to authenticated;
revoke execute on function public.rechner_speedrun_bestenliste(text) from public, anon;
grant execute on function public.rechner_speedrun_bestenliste(text) to authenticated;
