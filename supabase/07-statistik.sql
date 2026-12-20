-- Mathe-Vorabi, Teil 7: Statistik auf der Startseite.
-- Läuft NACH 04-boss-liga.sql. Einmal komplett im Supabase SQL Editor ausführen.
-- Es löscht nichts und darf mehrfach laufen.
--
-- Neu:
--   liga_verlauf     merkt sich für jede ausgewertete Woche Liga, Platz und XP pro Person.
--                    Daraus kommen "Wochen in der Liga" und "Top-3-Platzierungen".
--   statistik_laden  liefert alles für den Statistik-Tab in einem Aufruf.

-- ---------------------------------------------------------------
-- 1. Verlauf der Ligen
-- ---------------------------------------------------------------
create table if not exists public.liga_verlauf (
  woche date not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  liga integer not null check (liga between 0 and 2),
  platz integer not null check (platz >= 1),
  xp bigint not null default 0,
  primary key (woche, user_id)
);
alter table public.liga_verlauf enable row level security;
revoke all on public.liga_verlauf from anon, authenticated;

-- ligen_auswerten wie in 04-boss-liga.sql, schreibt jetzt zusätzlich liga_verlauf.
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

    insert into public.liga_verlauf (woche, user_id, liga, platz, xp)
      select w, r.user_id, r.liga, r.rang, r.xp from pg_temp.liga_rang r
      on conflict do nothing;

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

-- ---------------------------------------------------------------
-- 2. Alles für den Statistik-Tab
-- ---------------------------------------------------------------
create or replace function public.statistik_laden()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  heute date := (now() at time zone 'Europe/Berlin')::date;
  w date := public.wochen_start();
  p public.profile;
  meine integer;
  wochen integer := 1;
  pruef date;
  top3 integer;
  tage jsonb;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  perform public.ligen_auswerten();
  select * into p from public.profile where id = uid;

  -- XP der letzten 7 Tage: Runden (Lernpfad, Themen, Duelle), Feed, Boss-Belohnung.
  select jsonb_agg(jsonb_build_object('tag', t.tag, 'xp', t.xp) order by t.tag) into tage
  from (
    select d::date as tag,
      coalesce((select l.xp from public.lerntage l where l.user_id = uid and l.tag = d::date), 0)
      + coalesce((select sum(f.xp) from public.feed_antworten f where f.user_id = uid and f.tag = d::date), 0)
      + coalesce((select sum(b.xp) from public.boss_belohnungen b join public.boss_siege s on s.woche = b.woche
                  where b.user_id = uid and (s.besiegt_am at time zone 'Europe/Berlin')::date = d::date), 0) as xp
    from generate_series(heute - 6, heute, interval '1 day') d
  ) t;

  -- Liga und wie viele Wochen in Folge man schon darin ist (diese Woche zählt mit).
  select s.liga into meine from public.liga_stand s where s.user_id = uid;
  meine := coalesce(meine, 0);
  pruef := w - 7;
  while exists (select 1 from public.liga_verlauf v where v.user_id = uid and v.woche = pruef and v.liga = meine) loop
    wochen := wochen + 1;
    pruef := pruef - 7;
  end loop;

  select count(*) into top3 from public.liga_verlauf v where v.user_id = uid and v.platz <= 3 and v.xp > 0;

  return jsonb_build_object(
    'tage', coalesce(tage, '[]'::jsonb),
    'xp', coalesce(p.xp, 0),
    'streak', coalesce(p.streak, 0),
    'letzter_lerntag', p.letzter_lerntag,
    'laengste_streak', coalesce(p.laengste_streak, 0),
    'erstellt_am', p.erstellt_am,
    'liga', meine,
    'liga_wochen', wochen,
    'top3', top3
  );
end;
$$;

-- ---------------------------------------------------------------
-- 3. Rechte
-- ---------------------------------------------------------------
revoke execute on function public.ligen_auswerten() from public, anon, authenticated;
revoke execute on function public.statistik_laden() from public, anon;
grant execute on function public.statistik_laden() to authenticated;
