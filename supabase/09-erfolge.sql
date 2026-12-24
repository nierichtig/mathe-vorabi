-- Mathe-Vorabi, Teil 9: Achievements, Badges und drei Badge-Plätze im Profil.
-- Läuft NACH allen anderen Skripten (schema bis 08-gedankenstriche). Einmal komplett im Supabase SQL Editor ausführen.
-- Es löscht nichts außer dem Katalog (der wird neu geschrieben) und darf mehrfach laufen.
--
-- Ablauf: Die App ruft erfolge_pruefen() nach Lektionen, Duellen, Feed-Antworten usw. auf.
-- Die Funktion rechnet alle Werte selbst aus den Tabellen aus (nichts kommt vom Browser),
-- trägt neue Achievements ein und schreibt die Gedankenstriche gut:
--   leicht 5, mittel 20, schwer 75; gestuft Bronze 5, Silber 10, Gold 20, Platin 40, Diamant 75.
-- Schwere Achievements und hohe Stufen geben ein Badge. Im Profil zeigt man höchstens drei Badges,
-- verdiente und im Shop gekaufte Abzeichen gemischt (profile.ausgeruestet -> 'badges').

-- ---------------------------------------------------------------
-- 1. Tabellen
-- ---------------------------------------------------------------
create table if not exists public.erfolge_katalog (
  erfolg text not null,
  stufe integer not null check (stufe between 1 and 5),
  metrik text not null,
  schwelle numeric not null,
  belohnung integer not null check (belohnung >= 0),
  badge boolean not null default false,
  primary key (erfolg, stufe)
);
alter table public.erfolge_katalog enable row level security;
drop policy if exists "Angemeldete lesen Erfolge-Katalog" on public.erfolge_katalog;
create policy "Angemeldete lesen Erfolge-Katalog" on public.erfolge_katalog for select to authenticated using (true);
revoke all on public.erfolge_katalog from anon, authenticated;
grant select on public.erfolge_katalog to authenticated;

-- Welche Lektion zu welcher Einheit und welchem Abschnitt gehört (für "Einheit komplett").
create table if not exists public.lernpfad_lektionen (
  lektion text primary key,
  einheit text not null,
  abschnitt text not null,
  test boolean not null default false
);
alter table public.lernpfad_lektionen enable row level security;
revoke all on public.lernpfad_lektionen from anon, authenticated;

-- Freigeschaltete Achievements. Jede Stufe ist eine eigene Zeile.
create table if not exists public.erfolge (
  user_id uuid not null references auth.users (id) on delete cascade,
  erfolg text not null,
  stufe integer not null check (stufe between 1 and 5),
  am timestamptz not null default now(),
  primary key (user_id, erfolg, stufe)
);
alter table public.erfolge enable row level security;
-- Alle sehen, was andere freigeschaltet haben (für Profile).
drop policy if exists "Angemeldete lesen Erfolge" on public.erfolge;
create policy "Angemeldete lesen Erfolge" on public.erfolge for select to authenticated using (true);
revoke all on public.erfolge from anon, authenticated;
grant select on public.erfolge to authenticated;

-- ---------------------------------------------------------------
-- 2. Katalog (aus js/erfolge-daten.js und js/lernpfad-daten.js)
-- ---------------------------------------------------------------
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

-- ---------------------------------------------------------------
-- 3. Hilfsfunktionen (nicht von außen aufrufbar)
-- ---------------------------------------------------------------
-- Richtige Antworten in den ersten n Runden eines Duells.
create or replace function public.duell_punkte_bis(p_antworten jsonb, p_n integer)
returns integer
language sql
immutable
set search_path = ''
as $$
  select count(*)::integer
  from jsonb_array_elements(coalesce(p_antworten, '[]'::jsonb)) with ordinality as r(runde, i),
       jsonb_array_elements(case when jsonb_typeof(r.runde) = 'array' then r.runde else '[]'::jsonb end) as x(wert)
  where r.i <= p_n and x.wert = 'true'::jsonb;
$$;

-- Alle Werte, an denen Achievements hängen, für eine Person.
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

-- ---------------------------------------------------------------
-- 4. Prüfen und freischalten (die App ruft das auf)
-- ---------------------------------------------------------------
create or replace function public.erfolge_pruefen()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  m jsonb;
  r record;
  neu jsonb := '[]'::jsonb;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  m := public.erfolg_metriken(uid);
  for r in
    select k.* from public.erfolge_katalog k
    where coalesce((m ->> k.metrik)::numeric, 0) >= k.schwelle
      and not exists (select 1 from public.erfolge e where e.user_id = uid and e.erfolg = k.erfolg and e.stufe = k.stufe)
    order by k.erfolg, k.stufe
  loop
    insert into public.erfolge (user_id, erfolg, stufe) values (uid, r.erfolg, r.stufe) on conflict do nothing;
    if found then
      perform public.gs_gutschreiben(uid, r.belohnung, 'erfolg', r.erfolg || ':' || r.stufe);
      neu := neu || jsonb_build_object('erfolg', r.erfolg, 'stufe', r.stufe, 'belohnung', r.belohnung, 'badge', r.badge);
    end if;
  end loop;
  return jsonb_build_object(
    'metriken', m,
    'erfolge', coalesce((select jsonb_agg(jsonb_build_object('erfolg', e.erfolg, 'stufe', e.stufe, 'am', e.am)) from public.erfolge e where e.user_id = uid), '[]'::jsonb),
    'neu', neu
  );
end;
$$;

-- ---------------------------------------------------------------
-- 5. Badge-Plätze: höchstens drei, verdient ("erfolg:<id>:<stufe>") oder gekauft ("abzeichen:<id>")
-- ---------------------------------------------------------------
create or replace function public.badges_setzen(p_ids text[])
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  b text;
  neu jsonb;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  p_ids := coalesce(p_ids, '{}');
  if cardinality(p_ids) > 3 then raise exception 'Höchstens drei Badges'; end if;
  if cardinality(p_ids) <> (select count(distinct x) from unnest(p_ids) x) then raise exception 'Jedes Badge nur einmal'; end if;
  foreach b in array p_ids loop
    if b like 'abzeichen:%' then
      if not exists (select 1 from public.besitz s where s.user_id = uid and s.artikel = b) then
        raise exception 'Dieses Abzeichen gehört dir nicht';
      end if;
    elsif b ~ '^erfolg:[a-z0-9-]{1,30}:[1-5]$' then
      if not exists (
        select 1 from public.erfolge e join public.erfolge_katalog k on k.erfolg = e.erfolg and k.stufe = e.stufe
        where e.user_id = uid and e.erfolg = split_part(b, ':', 2) and e.stufe = split_part(b, ':', 3)::integer and k.badge
      ) then raise exception 'Dieses Badge hast du noch nicht'; end if;
    else
      raise exception 'Unbekanntes Badge';
    end if;
  end loop;
  update public.profile
    set ausgeruestet = (ausgeruestet - 'abzeichen') || jsonb_build_object('badges', to_jsonb(p_ids))
    where id = uid
    returning ausgeruestet into neu;
  return neu;
end;
$$;

-- Bisher ausgerüstete Shop-Abzeichen wandern in den ersten Badge-Platz.
update public.profile
  set ausgeruestet = (ausgeruestet - 'abzeichen') || jsonb_build_object('badges', jsonb_build_array(ausgeruestet ->> 'abzeichen'))
  where ausgeruestet ? 'abzeichen' and not ausgeruestet ? 'badges';

-- ---------------------------------------------------------------
-- 6. Rechte
-- ---------------------------------------------------------------
revoke execute on function public.duell_punkte_bis(jsonb, integer) from public, anon, authenticated;
revoke execute on function public.erfolg_metriken(uuid) from public, anon, authenticated;
revoke execute on function public.erfolge_pruefen() from public, anon;
revoke execute on function public.badges_setzen(text[]) from public, anon;
grant execute on function public.erfolge_pruefen() to authenticated;
grant execute on function public.badges_setzen(text[]) to authenticated;
