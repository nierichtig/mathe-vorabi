-- Mathe-Vorabi, Teil 13: XP für Shorts, Shorts im Feed, Feed-Beiträge per DM teilen.
-- Läuft NACH 12-neue-inhalte.sql. Einmal komplett im Supabase SQL Editor ausführen, darf mehrfach laufen.
-- Es löscht nichts außer dem Achievement-Katalog, der danach neu geschrieben wird (verdiente Achievements bleiben).
--
-- Neu:
--   * Tabelle shorts (welche Shorts es gibt) und short_stand (wer welches Short gesehen hat)
--   * RPCs short_starten / short_abschliessen: 10 XP einmal pro Short
--   * Feed-Beiträge "v:<short-id>" dürfen geliked und kommentiert werden
--   * Tabelle feed_geteilt zählt, wie oft ein Beitrag per DM geteilt wurde
--   * Achievements "Shorts-Fan" (gestuft) und "Kurzfilm-Kenner" (alle Shorts, mit Badge)

-- ---------------------------------------------------------------
-- 1. Shorts und Stand
-- ---------------------------------------------------------------
create table if not exists public.shorts (
  id text primary key check (id ~ '^[a-z0-9-]{3,60}$'),
  einheit text not null,
  thema text not null,
  sekunden integer not null check (sekunden between 10 and 600)
);

-- SHORTS-ANFANG (erzeugt von werkzeuge/erfolge-sql.js, nicht von Hand ändern)
insert into public.shorts (id, einheit, thema, sekunden) values
  ('ableitung-sekante-tangente', 'ableitung', 'kurvendiskussion', 45),
  ('e-funktion-eigene-ableitung', 'e-funktion', 'efunktion', 38),
  ('kettenregel', 'ableitung', 'kurvendiskussion', 44),
  ('hoch-tief-sattelpunkt', 'kurvendiskussion', 'kurvendiskussion', 40),
  ('ln-umkehrfunktion', 'e-funktion', 'efunktion', 40),
  ('integral-streifen', 'integral', 'efunktion', 37),
  ('flaeche-unter-x-achse', 'flaechen', 'efunktion', 32),
  ('flaeche-zwischen-graphen', 'flaechen', 'efunktion', 31),
  ('skalarprodukt-rechter-winkel', 'raum-vektoren', 'geometrie', 42),
  ('baumdiagramm-pfadregeln', 'zufallsgroessen', 'stochastik', 38),
  ('sigma-regeln', 'prognose', 'stochastik', 40),
  ('produktregel', 'ableitung', 'kurvendiskussion', 46),
  ('quotientenregel', 'ableitung', 'kurvendiskussion', 44),
  ('kurvendiskussion-6-schritte', 'kurvendiskussion', 'kurvendiskussion', 52),
  ('wendepunkt', 'kurvendiskussion', 'kurvendiskussion', 40),
  ('monotonie', 'kurvendiskussion', 'kurvendiskussion', 39),
  ('asymptoten-e-funktion', 'e-funktion', 'efunktion', 45),
  ('parameter-a-k', 'wachstum', 'efunktion', 42),
  ('ortskurve', 'kurvenscharen', 'kurvendiskussion', 37),
  ('extremwert-schachtel', 'rekonstruktion', 'kurvendiskussion', 46),
  ('steckbriefaufgabe', 'rekonstruktion', 'kurvendiskussion', 43),
  ('newton-verfahren', 'tangenten', 'kurvendiskussion', 44),
  ('hauptsatz', 'integral', 'efunktion', 46),
  ('mittelwert-integral', 'integral', 'efunktion', 36),
  ('rotationskoerper', 'rotation', 'efunktion', 41),
  ('uneigentliches-integral', 'e-integral', 'efunktion', 43),
  ('integrationsregeln', 'integral', 'efunktion', 43),
  ('aenderungsrate-bestand', 'bestaende', 'efunktion', 45),
  ('vektor-pfeil', 'raum-vektoren', 'geometrie', 41),
  ('geradengleichung', 'geraden', 'geometrie', 39),
  ('lage-geraden', 'geraden', 'geometrie', 44)
on conflict (id) do update set einheit = excluded.einheit, thema = excluded.thema, sekunden = excluded.sekunden;
-- SHORTS-ENDE

alter table public.shorts enable row level security;
drop policy if exists "Angemeldete lesen Shorts" on public.shorts;
create policy "Angemeldete lesen Shorts" on public.shorts for select to authenticated using (true);
revoke all on public.shorts from anon, authenticated;
grant select on public.shorts to authenticated;

create table if not exists public.short_stand (
  user_id uuid not null references auth.users (id) on delete cascade,
  short_id text not null references public.shorts (id) on delete cascade,
  gestartet_am timestamptz not null default now(),
  abgeschlossen_am timestamptz,
  primary key (user_id, short_id)
);
alter table public.short_stand enable row level security;
drop policy if exists "Eigenen Shortstand lesen" on public.short_stand;
create policy "Eigenen Shortstand lesen" on public.short_stand
  for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.short_stand from anon, authenticated;
grant select on public.short_stand to authenticated;

-- Beim ersten Abspielen: Startzeit merken. Wer neu startet, ohne fertig zu sein, beginnt die Uhr neu.
create or replace function public.short_starten(p_short text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'Nicht angemeldet'; end if;
  if not exists (select 1 from public.shorts where id = p_short) then raise exception 'Unbekanntes Short'; end if;
  insert into public.short_stand (user_id, short_id) values (auth.uid(), p_short)
    on conflict (user_id, short_id) do nothing;
end;
$$;

-- Die App meldet sich, wenn 80 % der Sekunden wirklich gelaufen sind (Tab sichtbar).
-- Der Server prüft, dass seit dem Start mindestens 70 % der Länge vergangen sind.
create or replace function public.short_abschliessen(p_short text)
returns table (xp integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  v public.shorts;
  s public.short_stand;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  select * into v from public.shorts where id = p_short;
  if v.id is null then raise exception 'Unbekanntes Short'; end if;
  select * into s from public.short_stand where user_id = uid and short_id = p_short for update;
  if s.short_id is null then raise exception 'Starte zuerst das Short'; end if;
  if s.abgeschlossen_am is not null then raise exception 'Für dieses Short hast du die XP schon'; end if;
  if now() - s.gestartet_am < make_interval(secs => v.sekunden * 0.7) then raise exception 'Das Short lief noch nicht lange genug'; end if;

  update public.short_stand set abgeschlossen_am = now() where user_id = uid and short_id = p_short;
  insert into public.runden (user_id, thema, richtig, gesamt, xp) values (uid, v.thema, 1, 1, 10);
  return query update public.profile p set xp = p.xp + 10 where p.id = uid returning p.xp;
end;
$$;

revoke execute on function public.short_starten(text) from public, anon;
revoke execute on function public.short_abschliessen(text) from public, anon;
grant execute on function public.short_starten(text) to authenticated;
grant execute on function public.short_abschliessen(text) to authenticated;

-- ---------------------------------------------------------------
-- 2. Shorts im Feed: Likes und Kommentare für "v:<id>"
-- ---------------------------------------------------------------
alter table public.feed_likes drop constraint if exists feed_likes_beitrag_check;
alter table public.feed_likes add constraint feed_likes_beitrag_check
  check (beitrag ~ '^(s:[a-z0-9-]{1,40}|a:[a-z0-9-]{1,40}:[0-9]{1,3}|i:[a-z]{1,20}|m:[a-z0-9-]{1,40}|v:[a-z0-9-]{3,60})$');
alter table public.feed_kommentare drop constraint if exists feed_kommentare_beitrag_check;
alter table public.feed_kommentare add constraint feed_kommentare_beitrag_check
  check (beitrag ~ '^(s:[a-z0-9-]{1,40}|a:[a-z0-9-]{1,40}:[0-9]{1,3}|i:[a-z]{1,20}|m:[a-z0-9-]{1,40}|v:[a-z0-9-]{3,60})$');

-- ---------------------------------------------------------------
-- 3. Geteilte Beiträge zählen (die Nachricht selbst steht in nachrichten.aufgabe)
-- ---------------------------------------------------------------
create table if not exists public.feed_geteilt (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profile (id) on delete cascade,
  beitrag text not null check (beitrag ~ '^(s:[a-z0-9-]{1,40}|a:[a-z0-9-]{1,40}:[0-9]{1,3}|i:[a-z]{1,20}|m:[a-z0-9-]{1,40}|v:[a-z0-9-]{3,60})$'),
  erstellt_am timestamptz not null default now()
);
create index if not exists feed_geteilt_beitrag on public.feed_geteilt (beitrag);
alter table public.feed_geteilt enable row level security;
drop policy if exists "Geteilt lesen" on public.feed_geteilt;
create policy "Geteilt lesen" on public.feed_geteilt for select to authenticated using (true);
drop policy if exists "Eigenes Teilen eintragen" on public.feed_geteilt;
create policy "Eigenes Teilen eintragen" on public.feed_geteilt for insert to authenticated with check (user_id = (select auth.uid()));
revoke all on public.feed_geteilt from anon, authenticated;
grant select on public.feed_geteilt to authenticated;
grant insert (beitrag) on public.feed_geteilt to authenticated;

-- Höchstens 30 Einträge pro Minute, damit niemand die Zahl hochtreibt.
create or replace function public.feed_geteilt_bremse()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.feed_geteilt g
      where g.user_id = new.user_id and g.erstellt_am > now() - interval '1 minute') >= 30 then
    raise exception 'Zu viele Nachrichten';
  end if;
  return new;
end;
$$;
revoke execute on function public.feed_geteilt_bremse() from public, anon, authenticated;
drop trigger if exists feed_geteilt_bremse on public.feed_geteilt;
create trigger feed_geteilt_bremse
  before insert on public.feed_geteilt
  for each row execute function public.feed_geteilt_bremse();

-- ---------------------------------------------------------------
-- 4. Achievements: Metriken um Shorts erweitert, Katalog neu
-- ---------------------------------------------------------------
-- METRIKEN-ANFANG (erzeugt von werkzeuge/erfolge-sql.js aus 09-erfolge.sql, nicht von Hand ändern)
create or replace function public.erfolg_metriken(p_user uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  p public.profile;
  m jsonb;
  einh jsonb;
  duell jsonb;
  berlin text := 'Europe/Berlin';
begin
  select * into p from public.profile where id = p_user;
  if p.id is null then return '{}'::jsonb; end if;

  -- Lernpfad: fertige Einheiten gesamt und pro Abschnitt
  with fertig as (
    select l.lektion from public.lektionen_stand l where l.user_id = p_user
  ), e as (
    select ll.einheit, ll.abschnitt, count(*) as n, count(f.lektion) as k
    from public.lernpfad_lektionen ll left join fertig f on f.lektion = ll.lektion
    group by ll.einheit, ll.abschnitt
  )
  select jsonb_build_object(
    'einheiten', count(*) filter (where e.n = e.k),
    'abschnitt_analysis', count(*) filter (where e.n = e.k and e.abschnitt = 'analysis'),
    'abschnitt_integralrechnung', count(*) filter (where e.n = e.k and e.abschnitt = 'integralrechnung'),
    'abschnitt_geometrie', count(*) filter (where e.n = e.k and e.abschnitt = 'geometrie'),
    'abschnitt_stochastik', count(*) filter (where e.n = e.k and e.abschnitt = 'stochastik')
  ) into einh from e;

  -- Duelle (nur beendete, an denen die Person beteiligt war)
  with d as (
    select x.*,
      case when x.spieler_a = p_user then x.spieler_b else x.spieler_a end as gegner,
      case when x.spieler_a = p_user then x.punkte_a else x.punkte_b end as meine,
      case when x.spieler_a = p_user then x.punkte_b else x.punkte_a end as seine,
      case when x.spieler_a = p_user then public.duell_punkte_bis(x.antworten_a, 2) else public.duell_punkte_bis(x.antworten_b, 2) end as meine2,
      case when x.spieler_a = p_user then public.duell_punkte_bis(x.antworten_b, 2) else public.duell_punkte_bis(x.antworten_a, 2) end as seine2
    from public.duelle x
    where p_user in (x.spieler_a, x.spieler_b) and x.status in ('fertig', 'aufgegeben', 'abgelaufen')
  ), folge as (
    select d.sieger = p_user as sieg,
      row_number() over (order by d.aktualisiert_am, d.id)
        - row_number() over (partition by d.sieger = p_user order by d.aktualisiert_am, d.id) as grp
    from d
  )
  select jsonb_build_object(
    'gegner', (select count(distinct d.gegner) from d where d.status = 'fertig'),
    'comeback', (select count(*) from d where d.sieger = p_user and d.status = 'fertig' and d.meine2 < d.seine2),
    'duell_perfekt', (select count(*) from d where d.sieger = p_user and d.meine >= 12),
    'duell_knapp', (select count(*) from d where d.status = 'fertig' and d.sieger = d.gegner and d.seine - d.meine = 1),
    'duell_serie', coalesce((select max(z.n) from (select count(*) as n from folge where folge.sieg group by folge.grp) z), 0),
    'rache', (select count(*) from d where d.sieger = p_user and exists (
               select 1 from d d2 where d2.gegner = d.gegner and d2.sieger = d.gegner and d2.aktualisiert_am < d.aktualisiert_am)),
    'elo_max', greatest(p.elo, coalesce((select max(case when d.spieler_a = p_user then d.elo_a_nachher else d.elo_b_nachher end) from d), 0))
  ) into duell;

  m := jsonb_build_object(
    'xp', p.xp,
    'streak', greatest(p.streak, p.laengste_streak),
    'lerntage', (select count(*) from public.lerntage t where t.user_id = p_user),
    'lektionen', (select count(*) from public.lektionen_stand l join public.lernpfad_lektionen ll on ll.lektion = l.lektion where l.user_id = p_user),
    'aufgaben', (select coalesce(sum(r.richtig), 0) from public.runden r where r.user_id = p_user),
    'videos', (select count(*) from public.video_stand v where v.user_id = p_user and v.abgeschlossen_am is not null),
    'shorts', (select count(*) from public.short_stand s where s.user_id = p_user and s.abgeschlossen_am is not null),
    'shorts_alle', case when (select count(*) from public.shorts) > 0
                      and (select count(*) from public.short_stand s where s.user_id = p_user and s.abgeschlossen_am is not null)
                          >= (select count(*) from public.shorts) then 1 else 0 end,
    'runde_perfekt', (select count(*) from public.runden r where r.user_id = p_user and r.gesamt >= 5 and r.richtig = r.gesamt),
    'wochenende', (select count(*) from public.lerntage a join public.lerntage b on b.user_id = a.user_id and b.tag = a.tag + 1
                   where a.user_id = p_user and extract(isodow from a.tag) = 6),
    'tests_perfekt', (select count(*) from public.lektionen_stand l join public.lernpfad_lektionen ll on ll.lektion = l.lektion and ll.test
                      where l.user_id = p_user and l.gesamt > 0 and l.beste >= l.gesamt),
    'test_abschnitte', (select count(distinct ll.abschnitt) from public.lektionen_stand l join public.lernpfad_lektionen ll on ll.lektion = l.lektion and ll.test
                        where l.user_id = p_user),
    'tag_xp', (select coalesce(max(t.xp), 0) from public.lerntage t where t.user_id = p_user),
    'tag_314', (select count(*) from public.lerntage t where t.user_id = p_user and t.xp = 314),
    'lektion_versuche', (select coalesce(max(l.versuche), 0) from public.lektionen_stand l where l.user_id = p_user),
    'siege', p.siege,
    'duelle', p.duelle,
    'remis', p.remis,
    'elo', duell -> 'elo_max',
    'elo_koenig', case when p.duelle >= 10
                    and exists (select 1 from public.profile o where o.id <> p_user and o.duelle >= 10)
                    and not exists (select 1 from public.profile o where o.id <> p_user and o.duelle >= 10 and o.elo >= p.elo)
                  then 1 else 0 end,
    'boss', (select count(*) from public.boss_belohnungen b where b.user_id = p_user),
    'endboss', (select count(*) from public.boss_belohnungen b join public.kurs_einstellungen e on e.id = 1
                where b.user_id = p_user and e.vorabi_datum is not null and e.vorabi_datum between b.woche and b.woche + 6),
    'boss_mvp', (select count(*) from public.boss_siege s where exists (
                   select 1 from public.boss_treffer(s.woche, s.besiegt_am) t
                   where t.user_id = p_user and t.treffer > 0
                     and t.treffer = (select max(t2.treffer) from public.boss_treffer(s.woche, s.besiegt_am) t2))),
    'liga', greatest(coalesce((select l.liga from public.liga_stand l where l.user_id = p_user), 0),
                     coalesce((select max(v.liga) from public.liga_verlauf v where v.user_id = p_user), 0)),
    'liga_sieg', (select count(*) from public.liga_verlauf v where v.user_id = p_user and v.platz = 1 and v.xp > 0),
    'gold_sieg', (select count(*) from public.liga_verlauf v where v.user_id = p_user and v.platz = 1 and v.liga = 2 and v.xp > 0),
    'feed_richtig', (select count(*) from public.feed_antworten f where f.user_id = p_user and f.richtig),
    'feed_minuten', (select coalesce(sum(z.sekunden), 0) / 60 from public.feed_zeit z where z.user_id = p_user),
    'nachrichten', (select count(*) from public.nachrichten n where n.von = p_user),
    'geteilt', (select count(*) from public.nachrichten n where n.von = p_user and n.aufgabe is not null),
    'kommentare', (select count(*) from public.feed_kommentare k where k.user_id = p_user),
    'likes', (select count(*) from public.feed_likes l where l.user_id = p_user),
    'meme_likes', (select count(*) from public.feed_likes l where l.user_id = p_user and l.beitrag like 'm:%'),
    'profilbild', case when p.avatar_pfad is not null then 1 else 0 end,
    'karten', (select count(distinct k.karte) from public.karten_besitz k where k.user_id = p_user),
    'karten_legendaer', (select count(distinct k.karte) from public.karten_besitz k join public.karten_katalog c on c.id = k.karte
                         where k.user_id = p_user and c.seltenheit = 3),
    'gs_verdient', (select coalesce(sum(b.betrag), 0) from public.buchungen b
                    where b.user_id = p_user and b.betrag > 0 and b.grund not in ('geschenk', 'erfolg', 'karten-verkauf', 'start')),
    'kaeufe', (select count(*) from public.besitz b where b.user_id = p_user),
    'ausgeruestet', case when p.ausgeruestet <> '{}'::jsonb and p.ausgeruestet <> '{"badges": []}'::jsonb then 1 else 0 end,
    'tausch', (select count(*) from public.tausch_angebote t where p_user in (t.von, t.an) and t.status = 'angenommen'),
    'geschenkt', (select coalesce(-sum(b.betrag), 0) from public.buchungen b where b.user_id = p_user and b.grund = 'geschenk-weg'),
    'fraktal_stufe', (select coalesce(max(b.stufe), 0) from public.besitz b where b.user_id = p_user and b.artikel like 'fraktal:%'),
    'fraktal_gold', (select count(*) from public.besitz b where b.user_id = p_user and b.artikel like 'fraktal:%' and coalesce((b.daten ->> 'gold')::boolean, false)),
    'nachteule', (select count(*) from public.runden r where r.user_id = p_user and extract(hour from r.gespielt_am at time zone berlin) between 2 and 3),
    'frueh', (select count(*) from public.runden r where r.user_id = p_user and extract(hour from r.gespielt_am at time zone berlin) = 5),
    'neujahr', (select count(*) from public.lerntage t where t.user_id = p_user and extract(month from t.tag) = 1 and extract(day from t.tag) = 1)
  );
  return m || einh || (duell - 'elo_max');
end;
$$;
revoke execute on function public.erfolg_metriken(uuid) from public, anon, authenticated;
-- METRIKEN-ENDE

-- KATALOG-ANFANG (erzeugt von werkzeuge/erfolge-sql.js, nicht von Hand ändern)
delete from public.erfolge_katalog;
insert into public.erfolge_katalog (erfolg, stufe, metrik, schwelle, belohnung, badge) values
  ('xp', 1, 'xp', 100, 5, false),
  ('xp', 2, 'xp', 1000, 10, false),
  ('xp', 3, 'xp', 5000, 20, false),
  ('xp', 4, 'xp', 15000, 40, false),
  ('xp', 5, 'xp', 40000, 75, true),
  ('flamme', 1, 'streak', 3, 5, false),
  ('flamme', 2, 'streak', 7, 10, false),
  ('flamme', 3, 'streak', 30, 20, false),
  ('flamme', 4, 'streak', 60, 40, true),
  ('flamme', 5, 'streak', 100, 75, true),
  ('fleissig', 1, 'lerntage', 5, 5, false),
  ('fleissig', 2, 'lerntage', 20, 10, false),
  ('fleissig', 3, 'lerntage', 50, 20, false),
  ('fleissig', 4, 'lerntage', 100, 40, false),
  ('fleissig', 5, 'lerntage', 150, 75, true),
  ('pfadfinder', 1, 'lektionen', 10, 5, false),
  ('pfadfinder', 2, 'lektionen', 30, 10, false),
  ('pfadfinder', 3, 'lektionen', 60, 20, false),
  ('pfadfinder', 4, 'lektionen', 90, 40, false),
  ('pfadfinder', 5, 'lektionen', 104, 75, true),
  ('rechenknecht', 1, 'aufgaben', 50, 5, false),
  ('rechenknecht', 2, 'aufgaben', 250, 10, false),
  ('rechenknecht', 3, 'aufgaben', 1000, 20, false),
  ('rechenknecht', 4, 'aufgaben', 2500, 40, false),
  ('rechenknecht', 5, 'aufgaben', 5000, 75, true),
  ('kino', 1, 'videos', 1, 5, false),
  ('kino', 2, 'videos', 5, 10, false),
  ('kino', 3, 'videos', 15, 20, false),
  ('kino', 4, 'videos', 25, 40, false),
  ('kino', 5, 'videos', 40, 75, true),
  ('shorts-fan', 1, 'shorts', 1, 5, false),
  ('shorts-fan', 2, 'shorts', 3, 10, false),
  ('shorts-fan', 3, 'shorts', 5, 20, false),
  ('shorts-fan', 4, 'shorts', 8, 40, false),
  ('shorts-fan', 5, 'shorts', 11, 75, true),
  ('kurzfilm-kenner', 1, 'shorts_alle', 1, 75, true),
  ('erste-schritte', 1, 'lektionen', 1, 5, false),
  ('volltreffer', 1, 'runde_perfekt', 1, 5, false),
  ('wochenende', 1, 'wochenende', 1, 5, false),
  ('einheit', 1, 'einheiten', 1, 20, false),
  ('fehlerfrei', 1, 'tests_perfekt', 1, 20, false),
  ('grosser-tag', 1, 'tag_xp', 300, 20, false),
  ('allrounder', 1, 'test_abschnitte', 4, 20, false),
  ('analysis', 1, 'abschnitt_analysis', 10, 75, true),
  ('integral', 1, 'abschnitt_integralrechnung', 5, 75, true),
  ('geometrie', 1, 'abschnitt_geometrie', 6, 75, true),
  ('stochastik', 1, 'abschnitt_stochastik', 7, 75, true),
  ('abiturreif', 1, 'einheiten', 28, 75, true),
  ('testsieger', 1, 'tests_perfekt', 28, 75, true),
  ('generalprobe', 1, 'probeabi', 1, 75, true),
  ('marathon', 1, 'tag_xp', 1000, 75, true),
  ('duellant', 1, 'siege', 1, 5, false),
  ('duellant', 2, 'siege', 10, 10, false),
  ('duellant', 3, 'siege', 25, 20, false),
  ('duellant', 4, 'siege', 50, 40, false),
  ('duellant', 5, 'siege', 100, 75, true),
  ('elo', 1, 'elo', 1050, 5, false),
  ('elo', 2, 'elo', 1100, 10, false),
  ('elo', 3, 'elo', 1200, 20, false),
  ('elo', 4, 'elo', 1300, 40, false),
  ('elo', 5, 'elo', 1400, 75, true),
  ('herausforderer', 1, 'duelle', 1, 5, false),
  ('kurs-kenner', 1, 'gegner', 5, 20, false),
  ('comeback', 1, 'comeback', 1, 20, false),
  ('unaufhaltsam', 1, 'duell_serie', 10, 75, true),
  ('perfektes-duell', 1, 'duell_perfekt', 1, 75, true),
  ('elo-koenig', 1, 'elo_koenig', 1, 75, true),
  ('bossjaeger', 1, 'boss', 1, 5, false),
  ('bossjaeger', 2, 'boss', 3, 10, false),
  ('bossjaeger', 3, 'boss', 6, 20, false),
  ('bossjaeger', 4, 'boss', 10, 40, false),
  ('bossjaeger', 5, 'boss', 15, 75, true),
  ('aufsteiger', 1, 'liga', 1, 20, false),
  ('goldliga', 1, 'liga', 2, 20, false),
  ('wochensieger', 1, 'liga_sieg', 1, 20, false),
  ('goldene-woche', 1, 'gold_sieg', 1, 75, true),
  ('mvp', 1, 'boss_mvp', 1, 75, true),
  ('endboss', 1, 'endboss', 1, 75, true),
  ('feed-fuchs', 1, 'feed_richtig', 10, 5, false),
  ('feed-fuchs', 2, 'feed_richtig', 50, 10, false),
  ('feed-fuchs', 3, 'feed_richtig', 200, 20, false),
  ('feed-fuchs', 4, 'feed_richtig', 500, 40, false),
  ('feed-fuchs', 5, 'feed_richtig', 1000, 75, true),
  ('dauerscroller', 1, 'feed_minuten', 15, 5, false),
  ('dauerscroller', 2, 'feed_minuten', 60, 10, false),
  ('dauerscroller', 3, 'feed_minuten', 180, 20, false),
  ('dauerscroller', 4, 'feed_minuten', 400, 40, false),
  ('dauerscroller', 5, 'feed_minuten', 800, 75, true),
  ('plaudertasche', 1, 'nachrichten', 10, 5, false),
  ('plaudertasche', 2, 'nachrichten', 50, 10, false),
  ('plaudertasche', 3, 'nachrichten', 150, 20, false),
  ('plaudertasche', 4, 'nachrichten', 300, 40, false),
  ('plaudertasche', 5, 'nachrichten', 600, 75, true),
  ('kommentator', 1, 'kommentare', 1, 5, false),
  ('kommentator', 2, 'kommentare', 10, 10, false),
  ('kommentator', 3, 'kommentare', 30, 20, false),
  ('kommentator', 4, 'kommentare', 75, 40, false),
  ('kommentator', 5, 'kommentare', 150, 75, true),
  ('hallo-kurs', 1, 'nachrichten', 1, 5, false),
  ('gefaellt-mir', 1, 'likes', 1, 5, false),
  ('teamwork', 1, 'geteilt', 1, 5, false),
  ('gesicht', 1, 'profilbild', 1, 5, false),
  ('sammler', 1, 'karten', 5, 5, false),
  ('sammler', 2, 'karten', 12, 10, false),
  ('sammler', 3, 'karten', 20, 20, false),
  ('sammler', 4, 'karten', 35, 40, false),
  ('sammler', 5, 'karten', 52, 75, true),
  ('sparfuchs', 1, 'gs_verdient', 100, 5, false),
  ('sparfuchs', 2, 'gs_verdient', 500, 10, false),
  ('sparfuchs', 3, 'gs_verdient', 1500, 20, false),
  ('sparfuchs', 4, 'gs_verdient', 3000, 40, false),
  ('sparfuchs', 5, 'gs_verdient', 6000, 75, true),
  ('schaufenster', 1, 'kaeufe', 1, 5, false),
  ('herausgeputzt', 1, 'ausgeruestet', 1, 5, false),
  ('tauschhaendler', 1, 'tausch', 1, 20, false),
  ('grosszuegig', 1, 'geschenkt', 50, 20, false),
  ('tiefgang', 1, 'fraktal_stufe', 5, 20, false),
  ('goldstueck', 1, 'fraktal_gold', 1, 20, false),
  ('legendaer', 1, 'karten_legendaer', 4, 75, true),
  ('nachteule', 1, 'nachteule', 1, 5, false),
  ('fruehaufsteher', 1, 'frueh', 1, 5, false),
  ('neujahr', 1, 'neujahr', 1, 5, false),
  ('patt', 1, 'remis', 1, 5, false),
  ('knapp', 1, 'duell_knapp', 1, 5, false),
  ('rache', 1, 'rache', 1, 20, false),
  ('kreiszahl', 1, 'tag_314', 1, 20, false),
  ('hartnaeckig', 1, 'lektion_versuche', 10, 20, false),
  ('meme-kenner', 1, 'meme_likes', 16, 20, false);

delete from public.lernpfad_lektionen;
insert into public.lernpfad_lektionen (lektion, einheit, abschnitt, test) values
  ('fk-1', 'funktionsklassen', 'analysis', false),
  ('fk-2', 'funktionsklassen', 'analysis', false),
  ('fk-3', 'funktionsklassen', 'analysis', false),
  ('fk-test', 'funktionsklassen', 'analysis', true),
  ('ks-1', 'kurvenscharen', 'analysis', false),
  ('ks-2', 'kurvenscharen', 'analysis', false),
  ('ks-test', 'kurvenscharen', 'analysis', true),
  ('gw-1', 'grenzwerte', 'analysis', false),
  ('gw-2', 'grenzwerte', 'analysis', false),
  ('gw-3', 'grenzwerte', 'analysis', false),
  ('gw-4', 'grenzwerte', 'analysis', false),
  ('gw-5', 'grenzwerte', 'analysis', false),
  ('gw-test', 'grenzwerte', 'analysis', true),
  ('ab-1', 'ableitung', 'analysis', false),
  ('ab-2', 'ableitung', 'analysis', false),
  ('ab-3', 'ableitung', 'analysis', false),
  ('ab-4', 'ableitung', 'analysis', false),
  ('ab-5', 'ableitung', 'analysis', false),
  ('ab-6', 'ableitung', 'analysis', false),
  ('ab-test', 'ableitung', 'analysis', true),
  ('tn-1', 'tangenten', 'analysis', false),
  ('tn-2', 'tangenten', 'analysis', false),
  ('tn-3', 'tangenten', 'analysis', false),
  ('tn-test', 'tangenten', 'analysis', true),
  ('kd-1', 'kurvendiskussion', 'analysis', false),
  ('kd-2', 'kurvendiskussion', 'analysis', false),
  ('kd-3', 'kurvendiskussion', 'analysis', false),
  ('kd-4', 'kurvendiskussion', 'analysis', false),
  ('kd-5', 'kurvendiskussion', 'analysis', false),
  ('kd-6', 'kurvendiskussion', 'analysis', false),
  ('kd-test', 'kurvendiskussion', 'analysis', true),
  ('rk-1', 'rekonstruktion', 'analysis', false),
  ('rk-2', 'rekonstruktion', 'analysis', false),
  ('rk-3', 'rekonstruktion', 'analysis', false),
  ('rk-4', 'rekonstruktion', 'analysis', false),
  ('rk-5', 'rekonstruktion', 'analysis', false),
  ('rk-test', 'rekonstruktion', 'analysis', true),
  ('ef-1', 'e-funktion', 'analysis', false),
  ('ef-2', 'e-funktion', 'analysis', false),
  ('ef-3', 'e-funktion', 'analysis', false),
  ('ef-4', 'e-funktion', 'analysis', false),
  ('ef-5', 'e-funktion', 'analysis', false),
  ('ef-6', 'e-funktion', 'analysis', false),
  ('ef-7', 'e-funktion', 'analysis', false),
  ('ef-8', 'e-funktion', 'analysis', false),
  ('ef-test', 'e-funktion', 'analysis', true),
  ('wz-1', 'wachstum', 'analysis', false),
  ('wz-2', 'wachstum', 'analysis', false),
  ('wz-3', 'wachstum', 'analysis', false),
  ('wz-4', 'wachstum', 'analysis', false),
  ('wz-test', 'wachstum', 'analysis', true),
  ('tg-1', 'trigonometrie', 'analysis', false),
  ('tg-2', 'trigonometrie', 'analysis', false),
  ('tg-3', 'trigonometrie', 'analysis', false),
  ('tg-4', 'trigonometrie', 'analysis', false),
  ('tg-5', 'trigonometrie', 'analysis', false),
  ('tg-test', 'trigonometrie', 'analysis', true),
  ('ig-1', 'integral', 'integralrechnung', false),
  ('ig-2', 'integral', 'integralrechnung', false),
  ('ig-3', 'integral', 'integralrechnung', false),
  ('ig-4', 'integral', 'integralrechnung', false),
  ('ig-5', 'integral', 'integralrechnung', false),
  ('ig-6', 'integral', 'integralrechnung', false),
  ('ig-test', 'integral', 'integralrechnung', true),
  ('fl-1', 'flaechen', 'integralrechnung', false),
  ('fl-2', 'flaechen', 'integralrechnung', false),
  ('fl-3', 'flaechen', 'integralrechnung', false),
  ('fl-4', 'flaechen', 'integralrechnung', false),
  ('fl-test', 'flaechen', 'integralrechnung', true),
  ('bs-1', 'bestaende', 'integralrechnung', false),
  ('bs-2', 'bestaende', 'integralrechnung', false),
  ('bs-test', 'bestaende', 'integralrechnung', true),
  ('ei-1', 'e-integral', 'integralrechnung', false),
  ('ei-2', 'e-integral', 'integralrechnung', false),
  ('ei-3', 'e-integral', 'integralrechnung', false),
  ('ei-4', 'e-integral', 'integralrechnung', false),
  ('ei-5', 'e-integral', 'integralrechnung', false),
  ('ei-test', 'e-integral', 'integralrechnung', true),
  ('rt-1', 'rotation', 'integralrechnung', false),
  ('rt-2', 'rotation', 'integralrechnung', false),
  ('rt-3', 'rotation', 'integralrechnung', false),
  ('rt-test', 'rotation', 'integralrechnung', true),
  ('rv-1', 'raum-vektoren', 'geometrie', false),
  ('rv-2', 'raum-vektoren', 'geometrie', false),
  ('rv-3', 'raum-vektoren', 'geometrie', false),
  ('rv-4', 'raum-vektoren', 'geometrie', false),
  ('rv-5', 'raum-vektoren', 'geometrie', false),
  ('rv-6', 'raum-vektoren', 'geometrie', false),
  ('rv-7', 'raum-vektoren', 'geometrie', false),
  ('rv-8', 'raum-vektoren', 'geometrie', false),
  ('rv-9', 'raum-vektoren', 'geometrie', false),
  ('rv-test', 'raum-vektoren', 'geometrie', true),
  ('gr-1', 'geraden', 'geometrie', false),
  ('gr-2', 'geraden', 'geometrie', false),
  ('gr-3', 'geraden', 'geometrie', false),
  ('gr-4', 'geraden', 'geometrie', false),
  ('gr-5', 'geraden', 'geometrie', false),
  ('gr-6', 'geraden', 'geometrie', false),
  ('gr-7', 'geraden', 'geometrie', false),
  ('gr-8', 'geraden', 'geometrie', false),
  ('gr-9', 'geraden', 'geometrie', false),
  ('gr-test', 'geraden', 'geometrie', true),
  ('la-1', 'lineare-abhaengigkeit', 'geometrie', false),
  ('la-2', 'lineare-abhaengigkeit', 'geometrie', false),
  ('la-3', 'lineare-abhaengigkeit', 'geometrie', false),
  ('la-4', 'lineare-abhaengigkeit', 'geometrie', false),
  ('la-test', 'lineare-abhaengigkeit', 'geometrie', true),
  ('eb-1', 'ebenen', 'geometrie', false),
  ('eb-2', 'ebenen', 'geometrie', false),
  ('eb-3', 'ebenen', 'geometrie', false),
  ('eb-4', 'ebenen', 'geometrie', false),
  ('eb-5', 'ebenen', 'geometrie', false),
  ('eb-test', 'ebenen', 'geometrie', true),
  ('el-1', 'ebenen-lage', 'geometrie', false),
  ('el-2', 'ebenen-lage', 'geometrie', false),
  ('el-3', 'ebenen-lage', 'geometrie', false),
  ('el-4', 'ebenen-lage', 'geometrie', false),
  ('el-5', 'ebenen-lage', 'geometrie', false),
  ('el-test', 'ebenen-lage', 'geometrie', true),
  ('ad-1', 'abstaende', 'geometrie', false),
  ('ad-2', 'abstaende', 'geometrie', false),
  ('ad-3', 'abstaende', 'geometrie', false),
  ('ad-4', 'abstaende', 'geometrie', false),
  ('ad-5', 'abstaende', 'geometrie', false),
  ('ad-test', 'abstaende', 'geometrie', true),
  ('zg-1', 'zufallsgroessen', 'stochastik', false),
  ('zg-2', 'zufallsgroessen', 'stochastik', false),
  ('zg-3', 'zufallsgroessen', 'stochastik', false),
  ('zg-4', 'zufallsgroessen', 'stochastik', false),
  ('zg-5', 'zufallsgroessen', 'stochastik', false),
  ('zg-6', 'zufallsgroessen', 'stochastik', false),
  ('zg-test', 'zufallsgroessen', 'stochastik', true),
  ('be-1', 'bernoulli', 'stochastik', false),
  ('be-2', 'bernoulli', 'stochastik', false),
  ('be-3', 'bernoulli', 'stochastik', false),
  ('be-4', 'bernoulli', 'stochastik', false),
  ('be-5', 'bernoulli', 'stochastik', false),
  ('be-test', 'bernoulli', 'stochastik', true),
  ('bi-1', 'binomial', 'stochastik', false),
  ('bi-2', 'binomial', 'stochastik', false),
  ('bi-3', 'binomial', 'stochastik', false),
  ('bi-4', 'binomial', 'stochastik', false),
  ('bi-5', 'binomial', 'stochastik', false),
  ('bi-6', 'binomial', 'stochastik', false),
  ('bi-test', 'binomial', 'stochastik', true),
  ('nd-1', 'normal-dichte', 'stochastik', false),
  ('nd-2', 'normal-dichte', 'stochastik', false),
  ('nd-3', 'normal-dichte', 'stochastik', false),
  ('nd-4', 'normal-dichte', 'stochastik', false),
  ('nd-5', 'normal-dichte', 'stochastik', false),
  ('nd-6', 'normal-dichte', 'stochastik', false),
  ('nd-test', 'normal-dichte', 'stochastik', true),
  ('pi-1', 'prognose', 'stochastik', false),
  ('pi-2', 'prognose', 'stochastik', false),
  ('pi-3', 'prognose', 'stochastik', false),
  ('pi-4', 'prognose', 'stochastik', false),
  ('pi-5', 'prognose', 'stochastik', false),
  ('pi-6', 'prognose', 'stochastik', false),
  ('pi-7', 'prognose', 'stochastik', false),
  ('pi-test', 'prognose', 'stochastik', true),
  ('ki-1', 'konfidenz', 'stochastik', false),
  ('ki-2', 'konfidenz', 'stochastik', false),
  ('ki-3', 'konfidenz', 'stochastik', false),
  ('ki-4', 'konfidenz', 'stochastik', false),
  ('ki-5', 'konfidenz', 'stochastik', false),
  ('ki-test', 'konfidenz', 'stochastik', true),
  ('nv-1', 'normalverteilung', 'stochastik', false),
  ('nv-2', 'normalverteilung', 'stochastik', false),
  ('nv-test', 'normalverteilung', 'stochastik', true);
-- KATALOG-ENDE
