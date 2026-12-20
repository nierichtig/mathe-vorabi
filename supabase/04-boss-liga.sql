-- Mathe-Vorabi, Teil 4: Kurs-Boss, Ligen und Feed.
-- Läuft NACH schema.sql, lernpfad.sql, 02-sozial.sql und 03-duell.sql.
-- Einmal komplett im Supabase SQL Editor ausführen. Es löscht nichts und darf mehrfach laufen.
--
-- Woche = Montag 00:00 bis Sonntag 23:59 deutscher Zeit.
-- Boss-Schaden = alle richtigen Antworten der Woche (Lernpfad, Themen-Runden, Duelle, Feed).
-- Wochen-XP (für die Ligen) = XP aus Runden + Feed + Boss-Belohnung der Woche.

-- ---------------------------------------------------------------
-- 1. Einstellungen: Vorabi-Datum
--    Ändern: update public.kurs_einstellungen set vorabi_datum = '2027-03-15';
-- ---------------------------------------------------------------
create table if not exists public.kurs_einstellungen (
  id integer primary key default 1 check (id = 1),
  vorabi_datum date,
  boss_lp_pro_person integer not null default 40 check (boss_lp_pro_person between 5 and 1000),
  boss_belohnung integer not null default 50 check (boss_belohnung between 0 and 500)
);
insert into public.kurs_einstellungen (id) values (1) on conflict (id) do nothing;
alter table public.kurs_einstellungen enable row level security;
drop policy if exists "Angemeldete lesen Einstellungen" on public.kurs_einstellungen;
create policy "Angemeldete lesen Einstellungen" on public.kurs_einstellungen
  for select to authenticated using (true);
revoke all on public.kurs_einstellungen from anon, authenticated;
grant select on public.kurs_einstellungen to authenticated;

-- Montag der Woche, in der ein Zeitpunkt liegt (deutsche Zeit).
create or replace function public.wochen_start(p_zeit timestamptz default now())
returns date
language sql
stable
set search_path = ''
as $$
  select date_trunc('week', (p_zeit at time zone 'Europe/Berlin'))::date;
$$;

-- Zeitpunkt Montag 00:00 deutscher Zeit.
create or replace function public.wochen_beginn(p_woche date)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select (p_woche::timestamp at time zone 'Europe/Berlin');
$$;

-- ---------------------------------------------------------------
-- 2. Feed: eine Aufgabe gibt einmal pro Tag 2 XP
-- ---------------------------------------------------------------
create table if not exists public.feed_antworten (
  user_id uuid not null references auth.users (id) on delete cascade,
  aufgabe text not null check (char_length(aufgabe) between 1 and 80),
  tag date not null,
  richtig boolean not null,
  xp integer not null default 0,
  beantwortet_am timestamptz not null default now(),
  primary key (user_id, aufgabe, tag)
);
create index if not exists feed_antworten_zeit on public.feed_antworten (beantwortet_am);
alter table public.feed_antworten enable row level security;
drop policy if exists "Eigene Feed-Antworten lesen" on public.feed_antworten;
create policy "Eigene Feed-Antworten lesen" on public.feed_antworten
  for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.feed_antworten from anon, authenticated;
grant select on public.feed_antworten to authenticated;

-- Scrollzeit pro Tag in Sekunden.
create table if not exists public.feed_zeit (
  user_id uuid not null references auth.users (id) on delete cascade,
  tag date not null,
  sekunden integer not null default 0 check (sekunden >= 0),
  primary key (user_id, tag)
);
alter table public.feed_zeit enable row level security;
drop policy if exists "Eigene Feed-Zeit lesen" on public.feed_zeit;
create policy "Eigene Feed-Zeit lesen" on public.feed_zeit
  for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.feed_zeit from anon, authenticated;
grant select on public.feed_zeit to authenticated;

-- ---------------------------------------------------------------
-- 3. Kurs-Boss
-- ---------------------------------------------------------------
create table if not exists public.boss_siege (
  woche date primary key,
  besiegt_am timestamptz not null default now(),
  lp integer not null
);
create table if not exists public.boss_belohnungen (
  woche date not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  xp integer not null,
  primary key (woche, user_id)
);
alter table public.boss_siege enable row level security;
alter table public.boss_belohnungen enable row level security;
revoke all on public.boss_siege, public.boss_belohnungen from anon, authenticated;

-- Lebenspunkte des Bosses dieser Woche: LP pro Person mal Kursgröße, Endboss doppelt.
create or replace function public.boss_lp(p_woche date)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select greatest(1, (select count(*) from public.profile)::integer)
       * e.boss_lp_pro_person
       * case when e.vorabi_datum is not null and e.vorabi_datum between p_woche and p_woche + 6 then 2 else 1 end
  from public.kurs_einstellungen e where e.id = 1;
$$;

-- Treffer pro Person in einer Woche (bis zu einem Zeitpunkt).
create or replace function public.boss_treffer(p_woche date, p_bis timestamptz default 'infinity')
returns table (user_id uuid, treffer bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select t.user_id, sum(t.n)::bigint
  from (
    select r.user_id, r.richtig::bigint as n from public.runden r
      where r.gespielt_am >= public.wochen_beginn(p_woche)
        and r.gespielt_am < public.wochen_beginn(p_woche + 7)
        and r.gespielt_am <= p_bis
    union all
    select f.user_id, 1 from public.feed_antworten f
      where f.richtig
        and f.beantwortet_am >= public.wochen_beginn(p_woche)
        and f.beantwortet_am < public.wochen_beginn(p_woche + 7)
        and f.beantwortet_am <= p_bis
  ) t
  group by t.user_id;
$$;

-- Prüft, ob der Boss dieser Woche gerade gefallen ist, und verteilt die Belohnung.
create or replace function public.boss_pruefen()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  w date := public.wochen_start();
  lp integer;
  schaden bigint;
  belohnung integer;
begin
  if exists (select 1 from public.boss_siege s where s.woche = w) then return; end if;
  lp := public.boss_lp(w);
  select coalesce(sum(t.treffer), 0) into schaden from public.boss_treffer(w) t;
  if schaden < lp then return; end if;

  insert into public.boss_siege (woche, lp) values (w, lp) on conflict (woche) do nothing;
  if not found then return; end if;

  select e.boss_belohnung into belohnung from public.kurs_einstellungen e where e.id = 1;
  insert into public.boss_belohnungen (woche, user_id, xp)
    select w, t.user_id, belohnung from public.boss_treffer(w) t where t.treffer > 0
    on conflict do nothing;
  update public.profile p set xp = p.xp + belohnung
    where p.id in (select t.user_id from public.boss_treffer(w) t where t.treffer > 0);
end;
$$;

create or replace function public.boss_nach_runde()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.richtig > 0 then perform public.boss_pruefen(); end if;
  return new;
end;
$$;
drop trigger if exists boss_nach_runde on public.runden;
create trigger boss_nach_runde
  after insert on public.runden
  for each row execute function public.boss_nach_runde();

-- Stand des Bosses für die App.
create or replace function public.boss_stand()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  w date := public.wochen_start();
  e public.kurs_einstellungen;
  lp integer;
  schaden bigint;
  helfer jsonb;
  sieg timestamptz;
begin
  if auth.uid() is null then raise exception 'Nicht angemeldet'; end if;
  select * into e from public.kurs_einstellungen where id = 1;
  lp := public.boss_lp(w);
  select coalesce(sum(t.treffer), 0) into schaden from public.boss_treffer(w) t;
  select s.besiegt_am into sieg from public.boss_siege s where s.woche = w;
  select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'avatar_pfad', p.avatar_pfad, 'treffer', t.treffer) order by t.treffer desc, p.name), '[]'::jsonb)
    into helfer
    from public.boss_treffer(w) t join public.profile p on p.id = t.user_id
    where t.treffer > 0;
  return jsonb_build_object(
    'woche', w,
    'lp', lp,
    'schaden', schaden,
    'besiegt_am', sieg,
    'endboss', e.vorabi_datum is not null and e.vorabi_datum between w and w + 6,
    'vorabi_datum', e.vorabi_datum,
    'belohnung', e.boss_belohnung,
    'helfer', helfer
  );
end;
$$;

-- ---------------------------------------------------------------
-- 4. Ligen: 0 = Bronze, 1 = Silber, 2 = Gold
-- ---------------------------------------------------------------
create table if not exists public.liga_stand (
  user_id uuid primary key references auth.users (id) on delete cascade,
  liga integer not null default 0 check (liga between 0 and 2),
  letzte_bewegung integer not null default 0 check (letzte_bewegung between -1 and 1)
);
-- Welche Wochen schon ausgewertet sind (Auf- und Abstieg).
create table if not exists public.liga_wochen (
  woche date primary key,
  ausgewertet_am timestamptz not null default now()
);
alter table public.liga_stand enable row level security;
alter table public.liga_wochen enable row level security;
revoke all on public.liga_stand, public.liga_wochen from anon, authenticated;

-- XP einer Woche pro Person.
create or replace function public.wochen_xp(p_woche date)
returns table (user_id uuid, xp bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, coalesce((
      select sum(r.xp) from public.runden r
      where r.user_id = p.id and r.gespielt_am >= public.wochen_beginn(p_woche) and r.gespielt_am < public.wochen_beginn(p_woche + 7)
    ), 0) + coalesce((
      select sum(f.xp) from public.feed_antworten f
      where f.user_id = p.id and f.beantwortet_am >= public.wochen_beginn(p_woche) and f.beantwortet_am < public.wochen_beginn(p_woche + 7)
    ), 0) + coalesce((
      select sum(b.xp) from public.boss_belohnungen b where b.user_id = p.id and b.woche = p_woche
    ), 0)
  from public.profile p;
$$;

-- Wertet alle abgelaufenen Wochen aus, die noch offen sind.
-- In jeder Liga steigen die besten 3 auf und die letzten 3 ab (bei kleinen Ligen höchstens die Hälfte).
-- Aufsteigen kann nur, wer in der Woche XP gesammelt hat.
create or replace function public.ligen_auswerten()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  jetzt date := public.wochen_start();
  w date;
begin
  perform pg_advisory_xact_lock(hashtext('mathe-vorabi-ligen'));
  insert into public.liga_stand (user_id) select p.id from public.profile p on conflict do nothing;

  select max(lw.woche) into w from public.liga_wochen lw;
  if w is null then
    insert into public.liga_wochen (woche) values (jetzt) on conflict do nothing;
    return;
  end if;

  while w < jetzt loop
    -- Rangfolge pro Liga nach den XP der Woche w, alle Ligen auf einmal.
    create temp table if not exists liga_rang (user_id uuid, liga integer, rang integer, rang_unten integer, n integer, xp bigint) on commit drop;
    delete from pg_temp.liga_rang where true;  -- Supabase (pg_safeupdate) verlangt WHERE
    insert into pg_temp.liga_rang
      select s.user_id, s.liga,
             row_number() over (partition by s.liga order by x.xp desc, p.name),
             row_number() over (partition by s.liga order by x.xp asc, p.name desc),
             count(*) over (partition by s.liga),
             x.xp
      from public.liga_stand s
      join public.wochen_xp(w) x on x.user_id = s.user_id
      join public.profile p on p.id = s.user_id;
    update public.liga_stand s set
      liga = case
        when r.liga < 2 and r.rang <= least(3, r.n / 2) and r.xp > 0 then r.liga + 1
        when r.liga > 0 and r.rang_unten <= least(3, r.n / 2) then r.liga - 1
        else r.liga end,
      letzte_bewegung = case
        when r.liga < 2 and r.rang <= least(3, r.n / 2) and r.xp > 0 then 1
        when r.liga > 0 and r.rang_unten <= least(3, r.n / 2) then -1
        else 0 end
    from pg_temp.liga_rang r where r.user_id = s.user_id;
    w := w + 7;
    insert into public.liga_wochen (woche) values (w) on conflict do nothing;
  end loop;
end;
$$;

-- Stand der eigenen Liga für die App. Wertet vorher offene Wochen aus.
create or replace function public.liga_laden()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  meine integer;
  bewegung integer;
  w date := public.wochen_start();
  mitglieder jsonb;
  anzahl jsonb;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  perform public.ligen_auswerten();
  select s.liga, s.letzte_bewegung into meine, bewegung from public.liga_stand s where s.user_id = uid;
  if meine is null then meine := 0; bewegung := 0; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'avatar_pfad', p.avatar_pfad, 'xp', x.xp) order by x.xp desc, p.name), '[]'::jsonb)
    into mitglieder
    from public.liga_stand s
    join public.profile p on p.id = s.user_id
    join public.wochen_xp(w) x on x.user_id = s.user_id
    where s.liga = meine;
  select jsonb_build_object(
      '0', count(*) filter (where s.liga = 0),
      '1', count(*) filter (where s.liga = 1),
      '2', count(*) filter (where s.liga = 2))
    into anzahl from public.liga_stand s;
  return jsonb_build_object('woche', w, 'liga', meine, 'bewegung', bewegung, 'mitglieder', mitglieder, 'anzahl', anzahl);
end;
$$;

-- ---------------------------------------------------------------
-- 5. Feed-Funktionen
-- ---------------------------------------------------------------
create or replace function public.feed_antwort(p_aufgabe text, p_richtig boolean)
returns table (xp integer, neu boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  heute date := (now() at time zone 'Europe/Berlin')::date;
  letzte timestamptz;
  gut integer := case when p_richtig then 2 else 0 end;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  if p_aufgabe !~ '^[a-z0-9-]{1,40}:[0-9]{1,3}$' then raise exception 'Unbekannte Aufgabe'; end if;
  -- Höchstens eine Antwort alle 3 Sekunden.
  select max(f.beantwortet_am) into letzte from public.feed_antworten f where f.user_id = uid;
  if letzte is not null and letzte > now() - interval '3 seconds' then
    raise exception 'Zu schnell hintereinander';
  end if;

  insert into public.feed_antworten (user_id, aufgabe, tag, richtig, xp)
  values (uid, p_aufgabe, heute, p_richtig, gut)
  on conflict do nothing;
  if not found then
    return query select p.xp, false from public.profile p where p.id = uid;
    return;
  end if;

  if gut > 0 then
    perform public.boss_pruefen();
  end if;
  return query update public.profile p set xp = p.xp + gut where p.id = uid returning p.xp, true;
end;
$$;

create or replace function public.feed_zeit_melden(p_sekunden integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  heute date := (now() at time zone 'Europe/Berlin')::date;
  summe integer;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  if p_sekunden not between 1 and 120 then raise exception 'Ungültige Zeit'; end if;
  insert into public.feed_zeit as z (user_id, tag, sekunden) values (uid, heute, p_sekunden)
  on conflict (user_id, tag) do update set sekunden = z.sekunden + excluded.sekunden
  returning z.sekunden into summe;
  return summe;
end;
$$;

-- ---------------------------------------------------------------
-- 6. Rechte
-- ---------------------------------------------------------------
revoke execute on function public.boss_lp(date) from public, anon, authenticated;
revoke execute on function public.boss_treffer(date, timestamptz) from public, anon, authenticated;
revoke execute on function public.boss_pruefen() from public, anon, authenticated;
revoke execute on function public.boss_nach_runde() from public, anon, authenticated;
revoke execute on function public.wochen_xp(date) from public, anon, authenticated;
revoke execute on function public.ligen_auswerten() from public, anon, authenticated;
revoke execute on function public.boss_stand() from public, anon;
revoke execute on function public.liga_laden() from public, anon;
revoke execute on function public.feed_antwort(text, boolean) from public, anon;
revoke execute on function public.feed_zeit_melden(integer) from public, anon;
grant execute on function public.boss_stand() to authenticated;
grant execute on function public.liga_laden() to authenticated;
grant execute on function public.feed_antwort(text, boolean) to authenticated;
grant execute on function public.feed_zeit_melden(integer) to authenticated;
