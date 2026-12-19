-- Mathe-Vorabi, Teil 8: Gedankenstriche (Währung), Shop, Fraktale, Sammelkarten, Tausch und Videos.
-- Läuft NACH allen anderen Skripten (schema bis 07-statistik). Einmal komplett im Supabase SQL Editor ausführen.
-- Es löscht nichts und darf mehrfach laufen.
--
-- Gedankenstriche gibt es nur für Erfolge, nie direkt für XP:
--   Startguthaben              50 (einmal)
--   Tagesziel 300 XP           5 + 1 Sammelkarte
--   alle 2500 XP gesamt        10 + 1 Sammelkarte
--   Kurs-Boss besiegt          30 für alle, die getroffen haben
--   Wochenauszahlung           alle mit mindestens 100 Wochen-XP: 10 + 2 pro Platz von unten
--                              (bei 16 Aktiven bekommt Platz 1: 10 + 32), Liga-Aufstieg +15
--   Duell gewonnen             5 (höchstens 3 Siege pro Tag zählen)
--   Streak 3/7/14/30/50/100    10/20/30/50/75/100
--   Karte verkaufen            2/8/25/80 je nach Seltenheit
-- Seltene Karten können zusätzlich nach richtigen Aufgaben (3 %) oder im Feed (4 %) auftauchen,
-- höchstens 3 solche Funde pro Tag. Gewürfelt wird nur hier in der Datenbank.
--
-- Der Kontostand steht in profile.gedankenstriche und ändert sich nur über die Funktionen unten.

-- ---------------------------------------------------------------
-- 1. Konto, Buchungen, Besitz
-- ---------------------------------------------------------------
alter table public.profile
  add column if not exists gedankenstriche integer not null default 0 check (gedankenstriche >= 0),
  add column if not exists streak_schutz integer not null default 0 check (streak_schutz between 0 and 2),
  add column if not exists ausgeruestet jsonb not null default '{}'::jsonb;

-- Weiterhin dürfen Angemeldete nur Name und Profilbild selbst ändern.
revoke update on public.profile from authenticated;
grant update (name, avatar_pfad) on public.profile to authenticated;

create table if not exists public.buchungen (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  betrag integer not null check (betrag <> 0),
  grund text not null check (char_length(grund) between 1 and 40),
  ref text check (ref is null or char_length(ref) <= 80),
  am timestamptz not null default now()
);
create index if not exists buchungen_user on public.buchungen (user_id, am desc);
-- Jede Belohnung gibt es pro Anlass nur einmal (z. B. Boss pro Woche).
create unique index if not exists buchungen_einmal on public.buchungen (user_id, grund, ref) where betrag > 0 and ref is not null;
alter table public.buchungen enable row level security;
drop policy if exists "Eigene Buchungen lesen" on public.buchungen;
create policy "Eigene Buchungen lesen" on public.buchungen
  for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.buchungen from anon, authenticated;
grant select on public.buchungen to authenticated;

create table if not exists public.shop_artikel (
  id text primary key,
  art text not null check (art in ('fraktal', 'palette', 'titel', 'farbe', 'rahmen', 'abzeichen', 'design', 'verbrauch')),
  preis integer not null check (preis > 0)
);
alter table public.shop_artikel enable row level security;
drop policy if exists "Angemeldete lesen den Shop" on public.shop_artikel;
create policy "Angemeldete lesen den Shop" on public.shop_artikel for select to authenticated using (true);
revoke all on public.shop_artikel from anon, authenticated;
grant select on public.shop_artikel to authenticated;

insert into public.shop_artikel (id, art, preis) values
  ('fraktal:cantor', 'fraktal', 40),
  ('fraktal:sierpinski', 'fraktal', 80),
  ('fraktal:koch', 'fraktal', 100),
  ('fraktal:pythagoras', 'fraktal', 120),
  ('fraktal:hilbert', 'fraktal', 120),
  ('fraktal:drachen', 'fraktal', 150),
  ('fraktal:teppich', 'fraktal', 150),
  ('fraktal:barnsley', 'fraktal', 200),
  ('fraktal:apollonius', 'fraktal', 250),
  ('fraktal:newton', 'fraktal', 300),
  ('fraktal:julia', 'fraktal', 350),
  ('fraktal:mandelbrot', 'fraktal', 400),
  ('fraktal:lorenz', 'fraktal', 600),
  ('palette:tafel', 'palette', 30),
  ('palette:ozean', 'palette', 30),
  ('palette:glut', 'palette', 30),
  ('palette:pastell', 'palette', 30),
  ('palette:neon', 'palette', 40),
  ('titel:integral-imperator', 'titel', 40),
  ('titel:ableitungs-ass', 'titel', 40),
  ('titel:vektor-virtuose', 'titel', 40),
  ('titel:stochastik-schamane', 'titel', 40),
  ('titel:kurvenfluesterer', 'titel', 40),
  ('titel:nullstellen-ninja', 'titel', 40),
  ('titel:grenzwert-gourmet', 'titel', 40),
  ('titel:asymptoten-akrobat', 'titel', 40),
  ('titel:binomial-boss', 'titel', 40),
  ('titel:wendepunkt-wizard', 'titel', 40),
  ('farbe:blau', 'farbe', 50),
  ('farbe:minze', 'farbe', 50),
  ('farbe:koralle', 'farbe', 50),
  ('farbe:lila', 'farbe', 50),
  ('farbe:gold', 'farbe', 80),
  ('rahmen:karton', 'rahmen', 30),
  ('rahmen:gepunktet', 'rahmen', 40),
  ('rahmen:gold', 'rahmen', 80),
  ('rahmen:regenbogen', 'rahmen', 100),
  ('abzeichen:integral', 'abzeichen', 25),
  ('abzeichen:pi', 'abzeichen', 25),
  ('abzeichen:summe', 'abzeichen', 25),
  ('abzeichen:unendlich', 'abzeichen', 25),
  ('abzeichen:e', 'abzeichen', 25),
  ('abzeichen:wurzel', 'abzeichen', 25),
  ('abzeichen:phi', 'abzeichen', 25),
  ('design:tafel', 'design', 120),
  ('design:karopapier', 'design', 120),
  ('design:millimeter', 'design', 120),
  ('design:nacht', 'design', 120),
  ('extra:streak-schutz', 'verbrauch', 30),
  ('extra:leben', 'verbrauch', 10),
  ('extra:kartenpaket', 'verbrauch', 40),
  ('extra:tipp', 'verbrauch', 3)
on conflict (id) do update set art = excluded.art, preis = excluded.preis;

-- Was jemand besitzt. Bei Fraktalen: stufe = Tiefe (1 bis 5), daten = Upgrades und Einstellungen.
create table if not exists public.besitz (
  user_id uuid not null references auth.users (id) on delete cascade,
  artikel text not null references public.shop_artikel (id),
  stufe integer not null default 1 check (stufe between 1 and 5),
  daten jsonb not null default '{}'::jsonb,
  gekauft_am timestamptz not null default now(),
  primary key (user_id, artikel)
);
alter table public.besitz enable row level security;
-- Alle sehen, was andere besitzen (für Profile und Fraktale anderer).
drop policy if exists "Angemeldete lesen Besitz" on public.besitz;
create policy "Angemeldete lesen Besitz" on public.besitz for select to authenticated using (true);
revoke all on public.besitz from anon, authenticated;
grant select on public.besitz to authenticated;

-- ---------------------------------------------------------------
-- 2. Hilfsfunktionen (nicht von außen aufrufbar)
-- ---------------------------------------------------------------
-- Gutschrift. Gibt false zurück, wenn es diese Belohnung schon gab.
create or replace function public.gs_gutschreiben(p_user uuid, p_betrag integer, p_grund text, p_ref text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_betrag <= 0 then return false; end if;
  insert into public.buchungen (user_id, betrag, grund, ref) values (p_user, p_betrag, p_grund, p_ref)
    on conflict do nothing;
  if not found then return false; end if;
  update public.profile set gedankenstriche = gedankenstriche + p_betrag where id = p_user;
  return true;
end;
$$;

-- Abbuchung für die angemeldete Person. Wirft einen Fehler, wenn das Guthaben nicht reicht.
create or replace function public.gs_abbuchen(p_user uuid, p_betrag integer, p_grund text, p_ref text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  neu integer;
begin
  update public.profile set gedankenstriche = gedankenstriche - p_betrag
    where id = p_user and gedankenstriche >= p_betrag
    returning gedankenstriche into neu;
  if neu is null then raise exception 'Nicht genug Gedankenstriche'; end if;
  insert into public.buchungen (user_id, betrag, grund, ref) values (p_user, -p_betrag, p_grund, p_ref);
  return neu;
end;
$$;

-- ---------------------------------------------------------------
-- 3. Sammelkarten
-- ---------------------------------------------------------------
create table if not exists public.karten_katalog (
  id text primary key,
  seltenheit integer not null check (seltenheit between 0 and 3)
);
insert into public.karten_katalog (id, seltenheit) values
  ('potenzregel', 0),
  ('e-ableitung', 0),
  ('ln-ableitung', 0),
  ('kettenregel', 0),
  ('produktregel', 0),
  ('tangente', 0),
  ('mitternachtsformel', 0),
  ('stammfunktion', 0),
  ('rotationsvolumen', 0),
  ('skalarprodukt', 0),
  ('vektorbetrag', 0),
  ('geradengleichung', 0),
  ('binomialkoeffizient', 0),
  ('bernoulli-formel', 0),
  ('erwartungswert', 0),
  ('binomial-kennwerte', 0),
  ('eulersche-zahl', 0),
  ('ln-stammfunktion', 0),
  ('e-integral', 0),
  ('halbwertszeit', 0),
  ('sinus-periode', 0),
  ('koordinatenform', 0),
  ('hessesche-normalform', 0),
  ('prognoseintervall', 0),
  ('stichprobenumfang', 0),
  ('hauptsatz', 1),
  ('euler-identitaet', 1),
  ('satz-pythagoras', 1),
  ('kreuzprodukt', 1),
  ('newton-verfahren', 1),
  ('sigma-regeln', 1),
  ('bayes', 1),
  ('gauss-glocke', 1),
  ('moivre-laplace', 1),
  ('wurzel-n-gesetz', 1),
  ('konfidenzintervall', 1),
  ('pascal', 2),
  ('fermat', 2),
  ('descartes', 2),
  ('leibniz', 2),
  ('newton', 2),
  ('jakob-bernoulli', 2),
  ('lovelace', 2),
  ('hilbert', 2),
  ('kolmogorow', 2),
  ('mandelbrot', 2),
  ('de-moivre', 2),
  ('hesse', 2),
  ('gauss', 3),
  ('euler', 3),
  ('noether', 3),
  ('archimedes', 3)
on conflict (id) do update set seltenheit = excluded.seltenheit;
alter table public.karten_katalog enable row level security;
drop policy if exists "Angemeldete lesen Kartenkatalog" on public.karten_katalog;
create policy "Angemeldete lesen Kartenkatalog" on public.karten_katalog for select to authenticated using (true);
revoke all on public.karten_katalog from anon, authenticated;
grant select on public.karten_katalog to authenticated;

-- Jede Zeile ist eine Karte (Doppelte sind mehrere Zeilen).
create table if not exists public.karten_besitz (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  karte text not null references public.karten_katalog (id),
  quelle text not null,
  erhalten_am timestamptz not null default now(),
  neu boolean not null default true
);
create index if not exists karten_besitz_user on public.karten_besitz (user_id, erhalten_am desc);
alter table public.karten_besitz enable row level security;
-- Alle sehen alle Karten, damit man Tauschangebote machen kann.
drop policy if exists "Angemeldete lesen Karten" on public.karten_besitz;
create policy "Angemeldete lesen Karten" on public.karten_besitz for select to authenticated using (true);
revoke all on public.karten_besitz from anon, authenticated;
grant select on public.karten_besitz to authenticated;

-- Zieht eine Karte. p_gewichte: Gewichte für gewöhnlich, selten, episch, legendär.
create or replace function public.karte_ziehen(p_user uuid, p_quelle text, p_gewichte integer[])
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  summe integer := p_gewichte[1] + p_gewichte[2] + p_gewichte[3] + p_gewichte[4];
  wurf double precision := random() * summe;
  stufe integer := 3;
  gezogen text;
begin
  if wurf < p_gewichte[1] then stufe := 0;
  elsif wurf < p_gewichte[1] + p_gewichte[2] then stufe := 1;
  elsif wurf < p_gewichte[1] + p_gewichte[2] + p_gewichte[3] then stufe := 2;
  end if;
  select k.id into gezogen from public.karten_katalog k where k.seltenheit = stufe order by random() limit 1;
  if gezogen is null then return null; end if;
  insert into public.karten_besitz (user_id, karte, quelle) values (p_user, gezogen, p_quelle);
  return gezogen;
end;
$$;

-- Seltener Fund: höchstens 3 pro Tag (deutsche Zeit).
create or replace function public.karte_fund(p_user uuid, p_chance double precision)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if random() >= p_chance then return; end if;
  if (select count(*) from public.karten_besitz b
      where b.user_id = p_user and b.quelle = 'fund'
        and (b.erhalten_am at time zone 'Europe/Berlin')::date = (now() at time zone 'Europe/Berlin')::date) >= 3 then
    return;
  end if;
  perform public.karte_ziehen(p_user, 'fund', array[0, 55, 35, 10]);
end;
$$;

-- ---------------------------------------------------------------
-- 4. Einnahmen über Trigger
-- ---------------------------------------------------------------
-- Richtige Aufgaben (Lernpfad, Themen, Duelle, Videos): Chance auf einen seltenen Fund.
create or replace function public.gs_nach_runde()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.richtig > 0 then
    perform public.karte_fund(new.user_id, 1 - power(0.97, least(new.richtig, 12)));
  end if;
  return new;
end;
$$;
drop trigger if exists gs_nach_runde on public.runden;
create trigger gs_nach_runde after insert on public.runden
  for each row execute function public.gs_nach_runde();

create or replace function public.gs_nach_feed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.richtig then perform public.karte_fund(new.user_id, 0.04); end if;
  return new;
end;
$$;
drop trigger if exists gs_nach_feed on public.feed_antworten;
create trigger gs_nach_feed after insert on public.feed_antworten
  for each row execute function public.gs_nach_feed();

-- Tagesziel: 300 XP an einem Tag.
create or replace function public.gs_tagesziel()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.xp >= 300 and (tg_op = 'INSERT' or old.xp < 300) then
    if public.gs_gutschreiben(new.user_id, 5, 'tagesziel', new.tag::text) then
      perform public.karte_ziehen(new.user_id, 'tagesziel', array[70, 22, 7, 1]);
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists gs_tagesziel on public.lerntage;
create trigger gs_tagesziel after insert or update of xp on public.lerntage
  for each row execute function public.gs_tagesziel();

-- XP-Meilensteine (alle 2500 XP) und Streak-Meilensteine.
create or replace function public.gs_profil_meilensteine()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  m integer;
  betrag integer;
begin
  if new.xp > old.xp then
    for m in (old.xp / 2500 + 1) .. (new.xp / 2500) loop
      if public.gs_gutschreiben(new.id, 10, 'xp-meilenstein', (m * 2500)::text) then
        perform public.karte_ziehen(new.id, 'meilenstein', array[40, 40, 17, 3]);
      end if;
    end loop;
  end if;
  if coalesce(new.streak, 0) > coalesce(old.streak, 0) then
    betrag := case new.streak when 3 then 10 when 7 then 20 when 14 then 30 when 30 then 50 when 50 then 75 when 100 then 100 else 0 end;
    if betrag > 0 then
      perform public.gs_gutschreiben(new.id, betrag, 'streak', new.streak || ':' || coalesce(new.letzter_lerntag::text, ''));
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists gs_profil_meilensteine on public.profile;
create trigger gs_profil_meilensteine after update of xp, streak on public.profile
  for each row execute function public.gs_profil_meilensteine();

-- Kurs-Boss besiegt.
create or replace function public.gs_nach_boss()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gs_gutschreiben(new.user_id, 30, 'boss', new.woche::text);
  return new;
end;
$$;
drop trigger if exists gs_nach_boss on public.boss_belohnungen;
create trigger gs_nach_boss after insert on public.boss_belohnungen
  for each row execute function public.gs_nach_boss();

-- Duell gewonnen (nur fertig gespielte Duelle, höchstens 3 Siege pro Tag).
create or replace function public.gs_nach_duell()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'fertig' and old.status <> 'fertig' and new.sieger is not null then
    if (select count(*) from public.buchungen b
        where b.user_id = new.sieger and b.grund = 'duell'
          and (b.am at time zone 'Europe/Berlin')::date = (now() at time zone 'Europe/Berlin')::date) < 3 then
      perform public.gs_gutschreiben(new.sieger, 5, 'duell', new.id::text);
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists gs_nach_duell on public.duelle;
create trigger gs_nach_duell after update of status on public.duelle
  for each row execute function public.gs_nach_duell();

-- Wochenauszahlung nach der Rangliste. Läuft, sobald ligen_auswerten eine Woche abschließt.
create or replace function public.gs_wochen_auszahlung(p_woche date)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer;
begin
  select count(*) into n from public.liga_verlauf v where v.woche = p_woche and v.xp >= 100;
  if n = 0 then return; end if;
  perform public.gs_gutschreiben(r.user_id, 10 + 2 * (n - r.platz + 1), 'woche', p_woche::text)
  from (
    select v.user_id, row_number() over (order by v.xp desc, v.user_id)::integer as platz
    from public.liga_verlauf v where v.woche = p_woche and v.xp >= 100
  ) r;
  perform public.gs_gutschreiben(s.user_id, 15, 'liga-aufstieg', p_woche::text)
  from public.liga_stand s
  join public.liga_verlauf v on v.user_id = s.user_id and v.woche = p_woche
  where s.letzte_bewegung = 1;
end;
$$;

create or replace function public.gs_nach_ligawoche()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gs_wochen_auszahlung(new.woche - 7);
  return new;
end;
$$;
drop trigger if exists gs_nach_ligawoche on public.liga_wochen;
create trigger gs_nach_ligawoche after insert on public.liga_wochen
  for each row execute function public.gs_nach_ligawoche();

-- ---------------------------------------------------------------
-- 5. Streak-Schutz: Streak und Lerntag fortschreiben (ersetzt die Fassung aus 02-sozial.sql)
--    Verpasste Tage werden mit Streak-Schutz überbrückt, wenn genug davon da ist.
-- ---------------------------------------------------------------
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

-- ---------------------------------------------------------------
-- 6. Shop: kaufen, upgraden, einstellen, ausrüsten
-- ---------------------------------------------------------------
-- Preis eines Fraktal-Upgrades. Tiefe 2..5 = 25/50/75/100 % vom Grundpreis (auf 5 gerundet).
create or replace function public.upgrade_preis(p_grundpreis integer, p_upgrade text, p_stufe integer)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case p_upgrade
    when 'tiefe' then greatest(5, (round(p_grundpreis * (p_stufe * 0.25) / 5.0) * 5)::integer)
    when 'form' then greatest(5, (round(p_grundpreis * 0.5 / 5.0) * 5)::integer)
    when 'animation' then 60
    when 'gold' then 150
  end;
$$;

-- p_upgrade: null (Artikel kaufen), 'tiefe', 'form', 'animation' oder 'gold' (nur Fraktale).
create or replace function public.kaufen(p_artikel text, p_upgrade text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  a public.shop_artikel;
  b public.besitz;
  preis integer;
  rest integer;
  karten jsonb := '[]'::jsonb;
  k text;
  i integer;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  select * into a from public.shop_artikel where id = p_artikel;
  if a.id is null then raise exception 'Unbekannter Artikel'; end if;

  if p_upgrade is not null then
    if a.art <> 'fraktal' or p_upgrade not in ('tiefe', 'form', 'animation', 'gold') then raise exception 'Unbekanntes Upgrade'; end if;
    if p_upgrade = 'form' and a.id = 'fraktal:hilbert' then raise exception 'Unbekanntes Upgrade'; end if;
    select * into b from public.besitz where user_id = uid and artikel = p_artikel for update;
    if b.artikel is null then raise exception 'Kauf zuerst das Fraktal'; end if;
    if p_upgrade = 'tiefe' then
      if b.stufe >= 5 then raise exception 'Schon auf höchster Stufe'; end if;
      preis := public.upgrade_preis(a.preis, 'tiefe', b.stufe);
    else
      if coalesce((b.daten ->> p_upgrade)::boolean, false) then raise exception 'Schon gekauft'; end if;
      preis := public.upgrade_preis(a.preis, p_upgrade, 0);
    end if;
    rest := public.gs_abbuchen(uid, preis, 'upgrade', p_artikel || ':' || p_upgrade);
    if p_upgrade = 'tiefe' then
      update public.besitz set stufe = stufe + 1 where user_id = uid and artikel = p_artikel;
    else
      update public.besitz set daten = daten || jsonb_build_object(p_upgrade, true) where user_id = uid and artikel = p_artikel;
    end if;
    return jsonb_build_object('gedankenstriche', rest);
  end if;

  if a.art = 'verbrauch' then
    if a.id = 'extra:streak-schutz' and (select p.streak_schutz from public.profile p where p.id = uid) >= 2 then
      raise exception 'Du hast schon 2 Streak-Schutz';
    end if;
    rest := public.gs_abbuchen(uid, a.preis, 'kauf', a.id);
    if a.id = 'extra:streak-schutz' then
      update public.profile set streak_schutz = streak_schutz + 1 where id = uid;
    elsif a.id = 'extra:kartenpaket' then
      for i in 1..3 loop
        k := public.karte_ziehen(uid, 'paket', array[70, 22, 7, 1]);
        karten := karten || to_jsonb(k);
      end loop;
    end if;
    -- extra:leben und extra:tipp wirken in der App (Leben liegen nur im Browser).
    return jsonb_build_object('gedankenstriche', rest, 'karten', karten);
  end if;

  if exists (select 1 from public.besitz where user_id = uid and artikel = a.id) then raise exception 'Schon gekauft'; end if;
  rest := public.gs_abbuchen(uid, a.preis, 'kauf', a.id);
  insert into public.besitz (user_id, artikel) values (uid, a.id);
  return jsonb_build_object('gedankenstriche', rest);
end;
$$;

-- Fraktal einstellen: Form-Regler (0 bis 1, nur mit Form-Upgrade), Palette (muss man besitzen), Animation an/aus.
create or replace function public.fraktal_einstellen(p_artikel text, p_form numeric, p_palette text, p_animation boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  b public.besitz;
  neu jsonb;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  select * into b from public.besitz where user_id = uid and artikel = p_artikel for update;
  if b.artikel is null or p_artikel not like 'fraktal:%' then raise exception 'Dieses Fraktal gehört dir nicht'; end if;
  neu := b.daten;
  if p_form is not null then
    if not coalesce((b.daten ->> 'form')::boolean, false) then raise exception 'Dafür brauchst du das Form-Upgrade'; end if;
    neu := neu || jsonb_build_object('wert', greatest(0, least(1, p_form)));
  end if;
  if p_palette is not null then
    if p_palette = 'gold' then
      if not coalesce((b.daten ->> 'gold')::boolean, false) then raise exception 'Dafür brauchst du das Gold-Upgrade'; end if;
    elsif p_palette <> 'karton' and not exists (select 1 from public.besitz x where x.user_id = uid and x.artikel = 'palette:' || p_palette) then
      raise exception 'Diese Palette gehört dir nicht';
    end if;
    neu := neu || jsonb_build_object('palette', p_palette);
  end if;
  if p_animation is not null then
    if p_animation and not coalesce((b.daten ->> 'animation')::boolean, false) then raise exception 'Dafür brauchst du das Animations-Upgrade'; end if;
    neu := neu || jsonb_build_object('an', p_animation);
  end if;
  update public.besitz set daten = neu where user_id = uid and artikel = p_artikel;
end;
$$;

-- Ausrüsten: p_platz = fraktal, titel, farbe, rahmen, abzeichen oder design. p_artikel null = ablegen.
create or replace function public.ausruesten(p_platz text, p_artikel text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  neu jsonb;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  if p_platz not in ('fraktal', 'titel', 'farbe', 'rahmen', 'abzeichen', 'design') then raise exception 'Unbekannter Platz'; end if;
  if p_artikel is not null then
    if not exists (
      select 1 from public.besitz b join public.shop_artikel a on a.id = b.artikel
      where b.user_id = uid and b.artikel = p_artikel and a.art = p_platz
    ) then raise exception 'Das gehört dir nicht'; end if;
    update public.profile set ausgeruestet = ausgeruestet || jsonb_build_object(p_platz, p_artikel) where id = uid returning ausgeruestet into neu;
  else
    update public.profile set ausgeruestet = ausgeruestet - p_platz where id = uid returning ausgeruestet into neu;
  end if;
  return neu;
end;
$$;

-- Gedankenstriche verschenken: 1 bis 100, höchstens 100 pro Tag.
create or replace function public.gs_schenken(p_an uuid, p_betrag integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  heute_weg integer;
  rest integer;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  if p_an = uid or not exists (select 1 from public.profile where id = p_an) then raise exception 'Unbekannte Person'; end if;
  if p_betrag not between 1 and 100 then raise exception 'Zwischen 1 und 100 Gedankenstriche'; end if;
  select coalesce(-sum(b.betrag), 0) into heute_weg from public.buchungen b
    where b.user_id = uid and b.grund = 'geschenk-weg'
      and (b.am at time zone 'Europe/Berlin')::date = (now() at time zone 'Europe/Berlin')::date;
  if heute_weg + p_betrag > 100 then raise exception 'Höchstens 100 Gedankenstriche pro Tag verschenken'; end if;
  rest := public.gs_abbuchen(uid, p_betrag, 'geschenk-weg', p_an::text);
  insert into public.buchungen (user_id, betrag, grund, ref) values (p_an, p_betrag, 'geschenk', uid::text);
  update public.profile set gedankenstriche = gedankenstriche + p_betrag where id = p_an;
  return rest;
end;
$$;

-- ---------------------------------------------------------------
-- 7. Karten verkaufen, gesehen markieren, tauschen
-- ---------------------------------------------------------------
create or replace function public.karten_verkaufen(p_ids bigint[])
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  summe integer;
  anzahl integer;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  if coalesce(array_length(p_ids, 1), 0) = 0 or array_length(p_ids, 1) > 50 then raise exception 'Wähle 1 bis 50 Karten'; end if;
  -- Karten in offenen Tauschangeboten bleiben liegen.
  if exists (select 1 from public.tausch_angebote t where t.status = 'offen' and (t.gebe && p_ids or t.will && p_ids)) then
    raise exception 'Eine dieser Karten steckt in einem offenen Tauschangebot';
  end if;
  with weg as (
    delete from public.karten_besitz b where b.user_id = uid and b.id = any (p_ids) returning b.karte
  )
  select count(*), coalesce(sum(case k.seltenheit when 0 then 2 when 1 then 8 when 2 then 25 else 80 end), 0)
    into anzahl, summe
    from weg join public.karten_katalog k on k.id = weg.karte;
  if anzahl <> array_length(p_ids, 1) then raise exception 'Nicht alle Karten gehören dir'; end if;
  insert into public.buchungen (user_id, betrag, grund, ref) values (uid, summe, 'karten-verkauf', null);
  update public.profile set gedankenstriche = gedankenstriche + summe where id = uid returning gedankenstriche into summe;
  return summe;
end;
$$;

create or replace function public.karten_gesehen()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.karten_besitz set neu = false where user_id = auth.uid() and neu;
$$;

create table if not exists public.tausch_angebote (
  id bigint generated always as identity primary key,
  von uuid not null references public.profile (id) on delete cascade,
  an uuid not null references public.profile (id) on delete cascade,
  gebe bigint[] not null default '{}',
  will bigint[] not null default '{}',
  status text not null default 'offen' check (status in ('offen', 'angenommen', 'abgelehnt', 'zurueckgezogen', 'ungueltig')),
  erstellt_am timestamptz not null default now(),
  erledigt_am timestamptz,
  check (von <> an),
  check (cardinality(gebe) + cardinality(will) between 1 and 10)
);
create index if not exists tausch_an on public.tausch_angebote (an, status);
create index if not exists tausch_von on public.tausch_angebote (von, status);
alter table public.tausch_angebote enable row level security;
drop policy if exists "Eigene Tauschangebote lesen" on public.tausch_angebote;
create policy "Eigene Tauschangebote lesen" on public.tausch_angebote
  for select to authenticated using ((select auth.uid()) in (von, an));
revoke all on public.tausch_angebote from anon, authenticated;
grant select on public.tausch_angebote to authenticated;

create or replace function public.tausch_anbieten(p_an uuid, p_gebe bigint[], p_will bigint[])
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
  p_gebe := coalesce(p_gebe, '{}'); p_will := coalesce(p_will, '{}');
  if p_an = uid then raise exception 'Mit dir selbst kannst du nicht tauschen'; end if;
  if cardinality(p_gebe) + cardinality(p_will) = 0 then raise exception 'Wähle mindestens eine Karte'; end if;
  if cardinality(p_gebe) > 5 or cardinality(p_will) > 5 then raise exception 'Höchstens 5 Karten pro Seite'; end if;
  if (select count(*) from public.karten_besitz where user_id = uid and id = any (p_gebe)) <> cardinality(p_gebe) then
    raise exception 'Nicht alle angebotenen Karten gehören dir';
  end if;
  if (select count(*) from public.karten_besitz where user_id = p_an and id = any (p_will)) <> cardinality(p_will) then
    raise exception 'Nicht alle gewünschten Karten gehören der anderen Person';
  end if;
  if (select count(*) from public.tausch_angebote where von = uid and status = 'offen') >= 10 then
    raise exception 'Du hast schon 10 offene Angebote';
  end if;
  insert into public.tausch_angebote (von, an, gebe, will) values (uid, p_an, p_gebe, p_will) returning id into neu;
  return neu;
end;
$$;

-- Annehmen oder ablehnen (nur die angefragte Person), zurückziehen (nur wer angeboten hat).
create or replace function public.tausch_antworten(p_id bigint, p_aktion text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  t public.tausch_angebote;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  select * into t from public.tausch_angebote where id = p_id for update;
  if t.id is null or t.status <> 'offen' then raise exception 'Dieses Angebot ist nicht mehr offen'; end if;

  if p_aktion = 'zurueckziehen' then
    if t.von <> uid then raise exception 'Nur wer angeboten hat, kann zurückziehen'; end if;
    update public.tausch_angebote set status = 'zurueckgezogen', erledigt_am = now() where id = p_id;
    return 'zurueckgezogen';
  end if;
  if t.an <> uid then raise exception 'Dieses Angebot ist nicht an dich'; end if;
  if p_aktion = 'ablehnen' then
    update public.tausch_angebote set status = 'abgelehnt', erledigt_am = now() where id = p_id;
    return 'abgelehnt';
  end if;
  if p_aktion <> 'annehmen' then raise exception 'Unbekannte Aktion'; end if;

  perform 1 from public.karten_besitz where id = any (t.gebe || t.will) for update;
  if (select count(*) from public.karten_besitz where user_id = t.von and id = any (t.gebe)) <> cardinality(t.gebe)
     or (select count(*) from public.karten_besitz where user_id = t.an and id = any (t.will)) <> cardinality(t.will) then
    update public.tausch_angebote set status = 'ungueltig', erledigt_am = now() where id = p_id;
    raise exception 'Eine der Karten ist nicht mehr da. Das Angebot ist ungültig.';
  end if;
  update public.karten_besitz set user_id = t.an, neu = true, quelle = 'tausch' where id = any (t.gebe);
  update public.karten_besitz set user_id = t.von, neu = true, quelle = 'tausch' where id = any (t.will);
  update public.tausch_angebote set status = 'angenommen', erledigt_am = now() where id = p_id;
  -- Andere offene Angebote mit denselben Karten werden ungültig.
  update public.tausch_angebote set status = 'ungueltig', erledigt_am = now()
    where status = 'offen' and id <> p_id and (gebe && (t.gebe || t.will) or will && (t.gebe || t.will));
  return 'angenommen';
end;
$$;

-- ---------------------------------------------------------------
-- 8. Videos im Lernpfad: 20 XP einmal pro Video
-- ---------------------------------------------------------------
create table if not exists public.videos (
  id text primary key check (id ~ '^[A-Za-z0-9_-]{11}$'),
  einheit text not null,
  thema text not null check (thema in ('efunktion', 'kurvendiskussion', 'geometrie', 'stochastik')),
  sekunden integer not null check (sekunden between 30 and 7200)
);
insert into public.videos (id, einheit, thema, sekunden) values
  ('Ujvec6wDr64', 'funktionsklassen', 'efunktion', 247),
  ('0tsv-OfsZNY', 'funktionsklassen', 'efunktion', 643),
  ('jCjDEUVtDfs', 'kurvenscharen', 'kurvendiskussion', 237),
  ('PkkOMAYIgYo', 'kurvenscharen', 'kurvendiskussion', 660),
  ('AFiOJfQDs6E', 'grenzwerte', 'kurvendiskussion', 214),
  ('8aUoOAHbBrk', 'grenzwerte', 'kurvendiskussion', 277),
  ('sjhwB-MmghY', 'grenzwerte', 'kurvendiskussion', 603),
  ('bOYroVaQEc0', 'ableitung', 'kurvendiskussion', 389),
  ('FO3MZrCR97g', 'ableitung', 'kurvendiskussion', 617),
  ('bvY7K41u1Yc', 'tangenten', 'kurvendiskussion', 300),
  ('RV557UlCkFk', 'tangenten', 'kurvendiskussion', 344),
  ('8dAtL1LFduc', 'kurvendiskussion', 'kurvendiskussion', 303),
  ('0F0CeyAbpmA', 'kurvendiskussion', 'kurvendiskussion', 1203),
  ('Taap7U4SkJI', 'rekonstruktion', 'kurvendiskussion', 263),
  ('9V3H3ha-Cxo', 'rekonstruktion', 'kurvendiskussion', 263),
  ('hxQHWL2_0Hw', 'rekonstruktion', 'kurvendiskussion', 867),
  ('wQTOV2zqHFE', 'integral', 'efunktion', 280),
  ('0vdcvDg-Lkk', 'integral', 'efunktion', 566),
  ('XONmXtVVcr4', 'flaechen', 'efunktion', 365),
  ('qT39IQ1l-cU', 'flaechen', 'efunktion', 601),
  ('jYUvyVWy2MQ', 'bestaende', 'efunktion', 243),
  ('IOTNqGcHT1g', 'rotation', 'efunktion', 157),
  ('mk7PZfAmB1g', 'rotation', 'efunktion', 579),
  ('9C1OOlLng2Q', 'raum-vektoren', 'geometrie', 175),
  ('VqUCX1g2OTc', 'raum-vektoren', 'geometrie', 143),
  ('R4nJTT60zU8', 'raum-vektoren', 'geometrie', 1179),
  ('YZ3Q7oRjDBw', 'geraden', 'geometrie', 248),
  ('GYbf-kCRJJI', 'geraden', 'geometrie', 218),
  ('S9m44EDVQ6M', 'geraden', 'geometrie', 1008),
  ('TfxWfMhWKxQ', 'lineare-abhaengigkeit', 'geometrie', 147),
  ('pLkde--khqs', 'lineare-abhaengigkeit', 'geometrie', 701),
  ('unwJSkloq8M', 'zufallsgroessen', 'stochastik', 244),
  ('2hK6MuUY5lM', 'zufallsgroessen', 'stochastik', 281),
  ('h6oLhYTGCs0', 'zufallsgroessen', 'stochastik', 330),
  ('P7bYN2s-px0', 'bernoulli', 'stochastik', 229),
  ('qRkUCU7oJ34', 'bernoulli', 'stochastik', 402),
  ('Han33kIlnnE', 'binomial', 'stochastik', 410),
  ('D0aHAmG3pQE', 'binomial', 'stochastik', 296),
  ('_f1vgWUiavY', 'normalverteilung', 'stochastik', 450),
  ('khdJpwkmNf8', 'normalverteilung', 'stochastik', 306)
on conflict (id) do update set einheit = excluded.einheit, thema = excluded.thema, sekunden = excluded.sekunden;
alter table public.videos enable row level security;
drop policy if exists "Angemeldete lesen Videos" on public.videos;
create policy "Angemeldete lesen Videos" on public.videos for select to authenticated using (true);
revoke all on public.videos from anon, authenticated;
grant select on public.videos to authenticated;

create table if not exists public.video_stand (
  user_id uuid not null references auth.users (id) on delete cascade,
  video text not null references public.videos (id) on delete cascade,
  gestartet_am timestamptz not null default now(),
  abgeschlossen_am timestamptz,
  primary key (user_id, video)
);
alter table public.video_stand enable row level security;
drop policy if exists "Eigenen Videostand lesen" on public.video_stand;
create policy "Eigenen Videostand lesen" on public.video_stand
  for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.video_stand from anon, authenticated;
grant select on public.video_stand to authenticated;

-- Beim ersten Abspielen: Startzeit merken.
create or replace function public.video_starten(p_video text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'Nicht angemeldet'; end if;
  if not exists (select 1 from public.videos where id = p_video) then raise exception 'Unbekanntes Video'; end if;
  insert into public.video_stand (user_id, video) values (auth.uid(), p_video) on conflict do nothing;
end;
$$;

-- Nach 80 % und richtiger Kontrollfrage. Seit dem Start muss mindestens 40 % der Videolänge vergangen sein
-- (80 % bei doppelter Geschwindigkeit).
create or replace function public.video_abschliessen(p_video text)
returns table (xp integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  v public.videos;
  s public.video_stand;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  select * into v from public.videos where id = p_video;
  if v.id is null then raise exception 'Unbekanntes Video'; end if;
  select * into s from public.video_stand where user_id = uid and video = p_video for update;
  if s.video is null then raise exception 'Starte zuerst das Video'; end if;
  if s.abgeschlossen_am is not null then raise exception 'Für dieses Video hast du die XP schon'; end if;
  if now() - s.gestartet_am < make_interval(secs => v.sekunden * 0.4) then raise exception 'Das Video lief noch nicht lange genug'; end if;

  update public.video_stand set abgeschlossen_am = now() where user_id = uid and video = p_video;
  insert into public.runden (user_id, thema, richtig, gesamt, xp) values (uid, v.thema, 1, 1, 20);
  return query update public.profile p set xp = p.xp + 20 where p.id = uid returning p.xp;
end;
$$;

-- ---------------------------------------------------------------
-- 9. Alles fürs eigene Konto in einem Aufruf
-- ---------------------------------------------------------------
create or replace function public.konto_laden()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  p public.profile;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  perform public.gs_gutschreiben(uid, 50, 'start', 'start');
  perform public.ligen_auswerten();
  select * into p from public.profile where id = uid;
  return jsonb_build_object(
    'gedankenstriche', p.gedankenstriche,
    'streak_schutz', p.streak_schutz,
    'ausgeruestet', p.ausgeruestet,
    'besitz', coalesce((select jsonb_agg(jsonb_build_object('artikel', b.artikel, 'stufe', b.stufe, 'daten', b.daten)) from public.besitz b where b.user_id = uid), '[]'::jsonb),
    'karten', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'karte', k.karte, 'neu', k.neu, 'quelle', k.quelle) order by k.erhalten_am desc) from public.karten_besitz k where k.user_id = uid), '[]'::jsonb),
    'buchungen', coalesce((select jsonb_agg(x) from (select b.betrag, b.grund, b.am from public.buchungen b where b.user_id = uid order by b.am desc limit 15) x), '[]'::jsonb),
    'videos', coalesce((select jsonb_agg(v.video) from public.video_stand v where v.user_id = uid and v.abgeschlossen_am is not null), '[]'::jsonb),
    'tausch_offen', (select count(*) from public.tausch_angebote t where t.an = uid and t.status = 'offen')
  );
end;
$$;

-- ---------------------------------------------------------------
-- 10. Startguthaben für alle bestehenden Konten
-- ---------------------------------------------------------------
select public.gs_gutschreiben(p.id, 50, 'start', 'start') from public.profile p;

-- ---------------------------------------------------------------
-- 11. Rechte
-- ---------------------------------------------------------------
revoke execute on function public.gs_gutschreiben(uuid, integer, text, text) from public, anon, authenticated;
revoke execute on function public.gs_abbuchen(uuid, integer, text, text) from public, anon, authenticated;
revoke execute on function public.karte_ziehen(uuid, text, integer[]) from public, anon, authenticated;
revoke execute on function public.karte_fund(uuid, double precision) from public, anon, authenticated;
revoke execute on function public.gs_wochen_auszahlung(date) from public, anon, authenticated;
revoke execute on function public.gs_nach_runde() from public, anon, authenticated;
revoke execute on function public.gs_nach_feed() from public, anon, authenticated;
revoke execute on function public.gs_tagesziel() from public, anon, authenticated;
revoke execute on function public.gs_profil_meilensteine() from public, anon, authenticated;
revoke execute on function public.gs_nach_boss() from public, anon, authenticated;
revoke execute on function public.gs_nach_duell() from public, anon, authenticated;
revoke execute on function public.gs_nach_ligawoche() from public, anon, authenticated;
revoke execute on function public.streak_nach_runde() from public, anon, authenticated;

revoke execute on function public.kaufen(text, text) from public, anon;
revoke execute on function public.fraktal_einstellen(text, numeric, text, boolean) from public, anon;
revoke execute on function public.ausruesten(text, text) from public, anon;
revoke execute on function public.gs_schenken(uuid, integer) from public, anon;
revoke execute on function public.karten_verkaufen(bigint[]) from public, anon;
revoke execute on function public.karten_gesehen() from public, anon;
revoke execute on function public.tausch_anbieten(uuid, bigint[], bigint[]) from public, anon;
revoke execute on function public.tausch_antworten(bigint, text) from public, anon;
revoke execute on function public.video_starten(text) from public, anon;
revoke execute on function public.video_abschliessen(text) from public, anon;
revoke execute on function public.konto_laden() from public, anon;
grant execute on function public.kaufen(text, text) to authenticated;
grant execute on function public.fraktal_einstellen(text, numeric, text, boolean) to authenticated;
grant execute on function public.ausruesten(text, text) to authenticated;
grant execute on function public.gs_schenken(uuid, integer) to authenticated;
grant execute on function public.karten_verkaufen(bigint[]) to authenticated;
grant execute on function public.karten_gesehen() to authenticated;
grant execute on function public.tausch_anbieten(uuid, bigint[], bigint[]) to authenticated;
grant execute on function public.tausch_antworten(bigint, text) to authenticated;
grant execute on function public.video_starten(text) to authenticated;
grant execute on function public.video_abschliessen(text) to authenticated;
grant execute on function public.konto_laden() to authenticated;
