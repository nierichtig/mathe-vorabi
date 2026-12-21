-- Mathe-Vorabi: Ableiten/Integrieren-Speedrun (60/120/300 Sekunden) mit Kurs-Bestenliste.
-- Nach den anderen Skripten einmal im Supabase SQL Editor ausführen. Mehrfach ausführen schadet nicht.
--
-- Ablauf: speedrun_starten merkt sich die Startzeit, speedrun_beenden wertet aus.
-- Ein Lauf zählt nur, wenn seit dem Start mindestens die gewählte Zeit vergangen ist.
-- XP: 4 pro richtiger Aufgabe, höchstens 200 XP am Tag aus Speedruns. Die Bestenliste zählt immer.
-- Der Lauf landet auch in public.runden (Thema "speedrun"): zählt für Streak, Boss und Funde.

create table if not exists public.speedrun_laeufe (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  modus text not null check (modus in ('ableiten', 'integrieren', 'mix')),
  dauer integer not null check (dauer in (60, 120, 300)),
  gestartet_am timestamptz not null default now(),
  beendet_am timestamptz,
  richtig integer,
  fehler integer,
  xp integer
);
create index if not exists speedrun_bestenliste on public.speedrun_laeufe (modus, dauer, richtig desc) where beendet_am is not null;
create index if not exists speedrun_nutzer on public.speedrun_laeufe (user_id, gestartet_am desc);

alter table public.speedrun_laeufe enable row level security;
drop policy if exists "Kurs sieht Speedruns" on public.speedrun_laeufe;
create policy "Kurs sieht Speedruns" on public.speedrun_laeufe
  for select to authenticated using (beendet_am is not null or user_id = auth.uid());
revoke all on public.speedrun_laeufe from anon, authenticated;
grant select on public.speedrun_laeufe to authenticated;

create or replace function public.speedrun_starten(p_modus text, p_dauer integer)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  neu bigint;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  if p_modus not in ('ableiten', 'integrieren', 'mix') or p_dauer not in (60, 120, 300) then
    raise exception 'Unbekannter Speedrun';
  end if;
  if exists (select 1 from public.speedrun_laeufe l where l.user_id = uid and l.gestartet_am > now() - interval '3 seconds') then
    raise exception 'Zu schnell hintereinander';
  end if;
  -- Abgebrochene Läufe aufräumen
  delete from public.speedrun_laeufe l
    where l.user_id = uid and l.beendet_am is null and l.gestartet_am < now() - interval '1 hour';
  insert into public.speedrun_laeufe (user_id, modus, dauer) values (uid, p_modus, p_dauer) returning id into neu;
  return neu;
end;
$$;

create or replace function public.speedrun_beenden(p_lauf bigint, p_richtig integer, p_fehler integer)
returns table (xp integer, gutschrift integer, rekord boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  lauf public.speedrun_laeufe;
  heute date := (now() at time zone 'Europe/Berlin')::date;
  schon integer;
  bisher integer;
  gut integer;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  select * into lauf from public.speedrun_laeufe l where l.id = p_lauf and l.user_id = uid for update;
  if lauf.id is null or lauf.beendet_am is not null then
    raise exception 'Speedrun unbekannt oder schon gewertet';
  end if;
  if now() < lauf.gestartet_am + make_interval(secs => lauf.dauer - 3) then
    raise exception 'Speedrun noch nicht vorbei';
  end if;
  if now() > lauf.gestartet_am + make_interval(secs => lauf.dauer + 600) then
    raise exception 'Speedrun abgelaufen';
  end if;
  -- Schneller als eine Aufgabe pro 1,5 Sekunden schafft niemand.
  if p_richtig < 0 or p_richtig > lauf.dauer / 1.5 or p_fehler < 0 or p_fehler > 1000 then
    raise exception 'Ungültiger Speedrun';
  end if;

  select coalesce(max(l.richtig), 0) into bisher from public.speedrun_laeufe l
    where l.user_id = uid and l.modus = lauf.modus and l.dauer = lauf.dauer and l.beendet_am is not null;
  select coalesce(sum(l.xp), 0) into schon from public.speedrun_laeufe l
    where l.user_id = uid and l.beendet_am is not null
      and (l.beendet_am at time zone 'Europe/Berlin')::date = heute;
  gut := greatest(0, least(p_richtig * 4, 200 - schon));

  update public.speedrun_laeufe l
    set beendet_am = now(), richtig = p_richtig, fehler = p_fehler, xp = gut
    where l.id = lauf.id;

  if p_richtig > 0 then
    insert into public.runden (user_id, thema, richtig, gesamt, xp)
    values (uid, 'speedrun', p_richtig, p_richtig + p_fehler, gut);
  end if;

  return query
    update public.profile p set xp = p.xp + gut where p.id = uid
    returning p.xp, gut, (p_richtig > bisher and p_richtig > 0);
end;
$$;

-- Bestwert pro Person für eine Kombination aus Modus und Dauer.
create or replace function public.speedrun_bestenliste(p_modus text, p_dauer integer)
returns table (user_id uuid, name text, avatar_pfad text, ausgeruestet jsonb, richtig integer, fehler integer, am timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select b.user_id, p.name, p.avatar_pfad, to_jsonb(p.ausgeruestet), b.richtig, b.fehler, b.beendet_am
  from (
    select distinct on (l.user_id) l.user_id, l.richtig, l.fehler, l.beendet_am
    from public.speedrun_laeufe l
    where l.modus = p_modus and l.dauer = p_dauer and l.beendet_am is not null and l.richtig > 0
    order by l.user_id, l.richtig desc, l.fehler asc, l.beendet_am asc
  ) b
  join public.profile p on p.id = b.user_id
  where auth.uid() is not null
  order by b.richtig desc, b.fehler asc, b.beendet_am asc;
$$;

revoke execute on function public.speedrun_starten(text, integer) from public, anon;
revoke execute on function public.speedrun_beenden(bigint, integer, integer) from public, anon;
revoke execute on function public.speedrun_bestenliste(text, integer) from public, anon;
grant execute on function public.speedrun_starten(text, integer) to authenticated;
grant execute on function public.speedrun_beenden(bigint, integer, integer) to authenticated;
grant execute on function public.speedrun_bestenliste(text, integer) to authenticated;
