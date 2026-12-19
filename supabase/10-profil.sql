-- Mathe-Vorabi, Teil 10: neues Profil, Streak-Kalender, Kurs-Aktivität auf der Startseite.
-- Läuft NACH allen anderen Skripten (schema bis 09-erfolge). Einmal komplett im Supabase SQL Editor ausführen.
-- Es löscht nichts und darf mehrfach laufen.
--
-- Neu:
--   profile.statistik_privat   Schalter in den Einstellungen: Statistik und Kalender für andere verbergen.
--   streak_schutz_tage         merkt sich, welche Tage ein Streak-Schutz überbrückt hat (Eisflamme im Kalender).
--   profil_laden               alles für das Profil (eigenes oder fremdes) in einem Aufruf.
--   kurs_aktivitaet            was im Kurs zuletzt passiert ist (Startseite).

-- ---------------------------------------------------------------
-- 1. Schalter "Statistik verbergen"
-- ---------------------------------------------------------------
alter table public.profile add column if not exists statistik_privat boolean not null default false;
revoke update on public.profile from authenticated;
grant update (name, avatar_pfad, statistik_privat) on public.profile to authenticated;

-- ---------------------------------------------------------------
-- 2. Tage, die ein Streak-Schutz überbrückt hat
-- ---------------------------------------------------------------
create table if not exists public.streak_schutz_tage (
  user_id uuid not null references auth.users (id) on delete cascade,
  tag date not null,
  primary key (user_id, tag)
);
alter table public.streak_schutz_tage enable row level security;
revoke all on public.streak_schutz_tage from anon, authenticated;

-- streak_nach_runde wie in 08-gedankenstriche.sql, trägt jetzt zusätzlich die überbrückten Tage ein.
create or replace function public.streak_nach_runde()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  heute date := (now() at time zone 'Europe/Berlin')::date;
  letzter date;
  schutz integer;
  luecke integer;
begin
  select p.letzter_lerntag, p.streak_schutz into letzter, schutz from public.profile p where p.id = new.user_id for update;
  luecke := case when letzter is null then null else heute - letzter - 1 end;

  if luecke > 0 and luecke <= schutz then
    insert into public.streak_schutz_tage (user_id, tag)
      select new.user_id, d::date from generate_series(letzter + 1, heute - 1, interval '1 day') d
      on conflict do nothing;
  end if;

  update public.profile p set
    streak = case
      when letzter = heute then p.streak
      when luecke = 0 then p.streak + 1
      when luecke > 0 and luecke <= schutz then p.streak + 1
      else 1
    end,
    streak_schutz = case when luecke > 0 and luecke <= schutz then p.streak_schutz - luecke else p.streak_schutz end,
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

-- ---------------------------------------------------------------
-- 3. Profil laden (eigenes oder fremdes)
-- ---------------------------------------------------------------
-- p_person null = ich. p_von/p_bis = Zeitraum des Kalenders (höchstens 62 Tage), Standard: dieser Monat.
create or replace function public.profil_laden(p_person uuid default null, p_von date default null, p_bis date default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  ziel uuid;
  heute date := (now() at time zone 'Europe/Berlin')::date;
  w date := public.wochen_start();
  von date;
  bis date;
  p public.profile;
  privat boolean;
  meine integer;
  wochen integer := 1;
  pruef date;
  top3 integer := 0;
  woche jsonb;
  monat jsonb;
  schutz jsonb;
  rekord_von date;
  rekord_bis date;
  karten integer;
  erfolge integer;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  ziel := coalesce(p_person, uid);
  select * into p from public.profile where id = ziel;
  if not found then raise exception 'Profil nicht gefunden'; end if;
  privat := ziel <> uid and p.statistik_privat;

  von := coalesce(p_von, date_trunc('month', heute)::date);
  bis := coalesce(p_bis, (date_trunc('month', heute) + interval '1 month - 1 day')::date);
  if bis < von or bis - von > 62 then raise exception 'Zeitraum zu lang'; end if;

  perform public.ligen_auswerten();
  select s.liga into meine from public.liga_stand s where s.user_id = ziel;
  meine := coalesce(meine, 0);

  select count(distinct k.karte) into karten from public.karten_besitz k where k.user_id = ziel;
  select count(distinct e.erfolg) into erfolge from public.erfolge e where e.user_id = ziel;

  if not privat then
    -- XP der letzten 7 Tage (wie statistik_laden in 07-statistik.sql)
    select jsonb_agg(jsonb_build_object('tag', t.tag, 'xp', t.xp) order by t.tag) into woche
    from (
      select d::date as tag,
        coalesce((select l.xp from public.lerntage l where l.user_id = ziel and l.tag = d::date), 0)
        + coalesce((select sum(f.xp) from public.feed_antworten f where f.user_id = ziel and f.tag = d::date), 0)
        + coalesce((select sum(b.xp) from public.boss_belohnungen b join public.boss_siege s on s.woche = b.woche
                    where b.user_id = ziel and (s.besiegt_am at time zone 'Europe/Berlin')::date = d::date), 0) as xp
      from generate_series(heute - 6, heute, interval '1 day') d
    ) t;

    -- Kalender: Lerntage und überbrückte Tage im Zeitraum
    select jsonb_agg(jsonb_build_object('tag', l.tag, 'xp', l.xp) order by l.tag) into monat
      from public.lerntage l where l.user_id = ziel and l.tag between von and bis;
    select jsonb_agg(s.tag order by s.tag) into schutz
      from public.streak_schutz_tage s where s.user_id = ziel and s.tag between von and bis;

    -- Längste Serie (Lerntage plus überbrückte Tage), für die Markierung im Kalender
    select min(x.tag), max(x.tag) into rekord_von, rekord_bis
    from (
      select t.tag, t.tag - (row_number() over (order by t.tag))::integer as gruppe
      from (select l.tag from public.lerntage l where l.user_id = ziel
            union select s.tag from public.streak_schutz_tage s where s.user_id = ziel) t
    ) x
    group by x.gruppe
    order by count(*) desc, max(x.tag) desc
    limit 1;

    pruef := w - 7;
    while exists (select 1 from public.liga_verlauf v where v.user_id = ziel and v.woche = pruef and v.liga = meine) loop
      wochen := wochen + 1;
      pruef := pruef - 7;
    end loop;
    select count(*) into top3 from public.liga_verlauf v where v.user_id = ziel and v.platz <= 3 and v.xp > 0;
  end if;

  return jsonb_build_object(
    'id', ziel,
    'privat', privat,
    'statistik_privat', p.statistik_privat,
    'von', von, 'bis', bis,
    'woche', coalesce(woche, '[]'::jsonb),
    'monat', coalesce(monat, '[]'::jsonb),
    'schutz_tage', coalesce(schutz, '[]'::jsonb),
    'rekord_von', rekord_von, 'rekord_bis', rekord_bis,
    'xp', coalesce(p.xp, 0),
    'elo', p.elo,
    'streak', coalesce(p.streak, 0),
    'letzter_lerntag', p.letzter_lerntag,
    'streak_schutz', p.streak_schutz,
    'laengste_streak', coalesce(p.laengste_streak, 0),
    'erstellt_am', p.erstellt_am,
    'liga', meine,
    'liga_wochen', case when privat then null else wochen end,
    'top3', case when privat then null else top3 end,
    'karten', karten,
    'erfolge', erfolge
  );
end;
$$;

-- ---------------------------------------------------------------
-- 4. Kurs-Aktivität (Startseite)
-- ---------------------------------------------------------------
-- Letzte 14 Tage, höchstens 12 Einträge: Achievements, Duellsiege, Boss besiegt, Liga-Aufstiege, Streak-Meilensteine.
create or replace function public.kurs_aktivitaet()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  heute date := (now() at time zone 'Europe/Berlin')::date;
  seit timestamptz := now() - interval '14 days';
  ergebnis jsonb;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  select jsonb_agg(x.eintrag order by x.am desc) into ergebnis
  from (
    select * from (
      -- Achievements: pro Person und Tag nur das höchste, damit Nachträge nicht alles fluten
      select e.am, jsonb_build_object('art', 'erfolg', 'am', e.am, 'person', e.user_id, 'name', p.name, 'avatar_pfad', p.avatar_pfad,
                                      'erfolg', e.erfolg, 'stufe', e.stufe) as eintrag
      from (
        select distinct on (e.user_id, (e.am at time zone 'Europe/Berlin')::date) e.*
        from public.erfolge e
        join public.erfolge_katalog k on k.erfolg = e.erfolg and k.stufe = e.stufe
        where e.am > seit
        order by e.user_id, (e.am at time zone 'Europe/Berlin')::date, k.belohnung desc, e.am desc
      ) e join public.profile p on p.id = e.user_id

      union all
      select d.aktualisiert_am, jsonb_build_object('art', 'duell', 'am', d.aktualisiert_am,
        'person', d.sieger, 'name', ps.name, 'avatar_pfad', ps.avatar_pfad,
        'gegner', case when d.sieger = d.spieler_a then d.spieler_b else d.spieler_a end, 'gegner_name', pg.name)
      from public.duelle d
      join public.profile ps on ps.id = d.sieger
      join public.profile pg on pg.id = case when d.sieger = d.spieler_a then d.spieler_b else d.spieler_a end
      where d.status in ('fertig', 'aufgegeben') and d.sieger is not null and d.aktualisiert_am > seit

      union all
      select s.besiegt_am, jsonb_build_object('art', 'boss', 'am', s.besiegt_am, 'woche', s.woche)
      from public.boss_siege s where s.besiegt_am > seit

      union all
      select public.wochen_start()::timestamptz, jsonb_build_object('art', 'liga', 'am', public.wochen_start(), 'person', l.user_id,
        'name', p.name, 'avatar_pfad', p.avatar_pfad, 'liga', l.liga)
      from public.liga_stand l join public.profile p on p.id = l.user_id
      where l.letzte_bewegung = 1 and public.wochen_start() > heute - 14

      union all
      select p.letzter_lerntag::timestamptz, jsonb_build_object('art', 'streak', 'am', p.letzter_lerntag, 'person', p.id,
        'name', p.name, 'avatar_pfad', p.avatar_pfad, 'tage', p.streak)
      from public.profile p
      where p.streak in (7, 14, 30, 50, 75, 100, 150, 200) and p.letzter_lerntag >= heute - 1
    ) alle
    order by am desc
    limit 12
  ) x;
  return coalesce(ergebnis, '[]'::jsonb);
end;
$$;

-- ---------------------------------------------------------------
-- 5. Rechte
-- ---------------------------------------------------------------
revoke execute on function public.profil_laden(uuid, date, date) from public, anon;
grant execute on function public.profil_laden(uuid, date, date) to authenticated;
revoke execute on function public.kurs_aktivitaet() from public, anon;
grant execute on function public.kurs_aktivitaet() to authenticated;
