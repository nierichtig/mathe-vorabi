-- Mathe-Vorabi, Teil 16: Truhen mit Kopfrechnen.
-- Läuft NACH 08-gedankenstriche.sql (und allen davor). Einmal komplett im Supabase SQL Editor ausführen.
-- Es löscht nichts und darf mehrfach laufen.
--
-- Truhen gibt es in vier Stufen: 0 Gewöhnlich, 1 Selten, 2 Episch, 3 Legendär.
--   Tägliche Aufgaben (je einmal pro Tag, deutsche Zeit):
--     eine Lektion lernen      Gewöhnliche Truhe
--     5 Minuten im Feed        Gewöhnliche Truhe
--     300 XP an einem Tag      Seltene Truhe
--   Shop: Gewöhnlich 40, Selten 90, Episch 200, Legendär 450, höchstens 2 Käufe pro Tag.
--
-- Vor dem Öffnen kommen bis zu 3 Kopfrechenaufgaben, jede schwerer und mit 5 Sekunden Zeit.
-- Richtig: Die Truhe steigt eine Stufe (eine legendäre bekommt ein Bonusfach). Falsch: nichts passiert,
-- man darf weiterrechnen. Ist die Zeit um, geht die Truhe so auf, wie sie ist.
-- Aufgabe und Lösung entstehen nur hier in der Datenbank, die Zeit misst der Server (1,5 s Puffer für das Netz).
--
-- Inhalt (gewürfelt beim Öffnen):
--   Gedankenstriche   Gewöhnlich 3–6, Selten 6–12, Episch 12–25, Legendär 30–50 (nicht in gekauften Truhen)
--   Sammelkarten      1 / 1 / 2 / 2, je besser die Truhe, desto seltener
--   Extras            1 / 2 / 2 / 3 Fächer, je eins aus:
--                     XP-Boost (doppelte XP) 10 / 15 / 30 / 60 Minuten
--                     Unendliche Leben 10 / 20 / 40 / 60 Minuten
--                     Streak-Freeze (bei vollem Vorrat stattdessen 15 Gedankenstriche)
--                     eine Sammelkarte mehr
--   Badges            Chance 5 / 5 / 25 / 60 % auf ein Badge, das es nur in Truhen gibt
--                     (bei allen schon gesammelt stattdessen 20 / 50 Gedankenstriche)

-- ---------------------------------------------------------------
-- 1. Tabellen
-- ---------------------------------------------------------------
create table if not exists public.truhen (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  stufe integer not null check (stufe between 0 and 3),
  start_stufe integer not null check (start_stufe between 0 and 3),
  bonus integer not null default 0 check (bonus between 0 and 3),
  quelle text not null check (quelle in ('tag-lektion', 'tag-feed', 'tag-xp', 'shop', 'geschenk')),
  ref text check (ref is null or char_length(ref) <= 80),
  erhalten_am timestamptz not null default now(),
  schritt integer not null default 0 check (schritt between 0 and 3),
  aufgabe text,
  loesung integer,
  frist timestamptz,
  versuche integer not null default 0,
  geoeffnet_am timestamptz,
  inhalt jsonb
);
create index if not exists truhen_user on public.truhen (user_id, geoeffnet_am, erhalten_am desc);
create unique index if not exists truhen_einmal on public.truhen (user_id, quelle, ref) where ref is not null;
alter table public.truhen enable row level security;
-- Kein direkter Lesezugriff (die Lösung steht in der Zeile). Alles läuft über truhen_laden().
revoke all on public.truhen from anon, authenticated;

-- Laufende Effekte aus Truhen
create table if not exists public.truhen_effekte (
  user_id uuid primary key references auth.users (id) on delete cascade,
  xp_boost_bis timestamptz,
  leben_bis timestamptz
);
alter table public.truhen_effekte enable row level security;
drop policy if exists "Eigene Effekte lesen" on public.truhen_effekte;
create policy "Eigene Effekte lesen" on public.truhen_effekte
  for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.truhen_effekte from anon, authenticated;
grant select on public.truhen_effekte to authenticated;

-- Badges, die es nur in Truhen gibt. Nicht im Shop und nicht kaufbar (Sperre unten).
insert into public.shop_artikel (id, art, preis) values
  ('abzeichen:truhe-nabla', 'abzeichen', 1000000),
  ('abzeichen:truhe-partiell', 'abzeichen', 1000000),
  ('abzeichen:truhe-senkrecht', 'abzeichen', 1000000),
  ('abzeichen:truhe-aleph', 'abzeichen', 1000000),
  ('abzeichen:truhe-ringintegral', 'abzeichen', 1000000),
  ('abzeichen:truhe-zeta', 'abzeichen', 1000000)
on conflict (id) do nothing;

create or replace function public.truhen_badge_sperre()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.artikel like 'abzeichen:truhe-%' and auth.uid() is not null
     and coalesce(current_setting('mv.truhe', true), '') <> '1' then
    raise exception 'Dieses Abzeichen gibt es nur in Truhen';
  end if;
  return new;
end;
$$;
drop trigger if exists truhen_badge_sperre on public.besitz;
create trigger truhen_badge_sperre before insert or update on public.besitz
  for each row execute function public.truhen_badge_sperre();

-- ---------------------------------------------------------------
-- 2. Hilfsfunktionen (nicht von außen aufrufbar)
-- ---------------------------------------------------------------
create or replace function public.truhe_zufall(p_von integer, p_bis integer)
returns integer
language sql
volatile
set search_path = ''
as $$ select p_von + floor(random() * (p_bis - p_von + 1))::integer; $$;

-- Kopfrechenaufgabe für Schritt 1 bis 3, jede schwerer.
create or replace function public.truhe_aufgabe(p_schritt integer, out aufgabe text, out loesung integer)
language plpgsql
volatile
set search_path = ''
as $$
declare
  a integer;
  b integer;
begin
  if p_schritt = 1 then
    a := public.truhe_zufall(23, 79); b := public.truhe_zufall(12, 49);
    if random() < 0.5 then aufgabe := a || ' + ' || b; loesung := a + b;
    else aufgabe := a || ' − ' || b; loesung := a - b; end if;
    if loesung <= 0 then aufgabe := a || ' + ' || b; loesung := a + b; end if;
  elsif p_schritt = 2 then
    a := public.truhe_zufall(3, 9); b := public.truhe_zufall(12, 19);
    if random() < 0.5 then aufgabe := a || ' · ' || b; else aufgabe := b || ' · ' || a; end if;
    loesung := a * b;
  else
    if random() < 0.4 then
      a := public.truhe_zufall(11, 19); aufgabe := a || '²'; loesung := a * a;
    else
      a := public.truhe_zufall(21, 49); b := public.truhe_zufall(3, 9);
      aufgabe := a || ' · ' || b; loesung := a * b;
    end if;
  end if;
end;
$$;

-- Eine Truhe geben. Gibt null zurück, wenn es diese Truhe (quelle + ref) schon gab.
create or replace function public.truhe_geben(p_user uuid, p_stufe integer, p_quelle text, p_ref text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  neu bigint;
begin
  insert into public.truhen (user_id, stufe, start_stufe, quelle, ref)
    values (p_user, p_stufe, p_stufe, p_quelle, p_ref)
    on conflict do nothing
    returning id into neu;
  return neu;
end;
$$;

-- Inhalt würfeln und gutschreiben. Läuft nur aus truhe_oeffnen.
create or replace function public.truhe_inhalt(p_user uuid, p_truhe public.truhen)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s integer := p_truhe.stufe;
  gekauft boolean := p_truhe.quelle = 'shop';
  inhalt jsonb := '[]'::jsonb;
  gs integer := 0;
  karten integer;
  extras integer;
  gewichte integer[];
  wurf double precision;
  k text;
  i integer;
  minuten integer;
  badge text;
  pool text[];
begin
  perform set_config('mv.truhe', '1', true);
  insert into public.truhen_effekte (user_id) values (p_user) on conflict do nothing;

  -- Gedankenstriche
  if not gekauft then
    gs := case s when 0 then public.truhe_zufall(3, 6) when 1 then public.truhe_zufall(6, 12) when 2 then public.truhe_zufall(12, 25) else public.truhe_zufall(30, 50) end;
    inhalt := inhalt || jsonb_build_object('art', 'gs', 'menge', gs);
  end if;

  -- Sammelkarten
  karten := case s when 0 then 1 when 1 then 1 when 2 then 2 else 2 end;
  extras := case s when 0 then 1 when 1 then 2 when 2 then 2 else 3 end + p_truhe.bonus + case when gekauft then 1 else 0 end;
  gewichte := case s when 0 then array[70, 22, 7, 1] when 1 then array[45, 40, 13, 2] when 2 then array[15, 50, 30, 5] else array[0, 45, 40, 15] end;

  -- Badge-Chance (nimmt ein Extra-Fach ein)
  if random() < (case s when 0 then 0.05 when 1 then 0.05 when 2 then 0.25 else 0.6 end) then
    pool := case when s = 3
      then array['abzeichen:truhe-aleph', 'abzeichen:truhe-ringintegral', 'abzeichen:truhe-zeta']
      else array['abzeichen:truhe-nabla', 'abzeichen:truhe-partiell', 'abzeichen:truhe-senkrecht'] end;
    select x into badge from unnest(pool) x
      where not exists (select 1 from public.besitz b where b.user_id = p_user and b.artikel = x)
      order by random() limit 1;
    if badge is not null then
      insert into public.besitz (user_id, artikel) values (p_user, badge) on conflict do nothing;
      inhalt := inhalt || jsonb_build_object('art', 'badge', 'id', badge);
    else
      gs := gs + case when s = 3 then 50 else 20 end;
      inhalt := inhalt || jsonb_build_object('art', 'gs', 'menge', case when s = 3 then 50 else 20 end, 'statt', 'badge');
    end if;
    extras := extras - 1;
  end if;

  -- Extras
  for i in 1..greatest(extras, 0) loop
    wurf := random() * 100;
    if wurf < 35 then
      minuten := case s when 0 then 10 when 1 then 15 when 2 then 30 else 60 end;
      update public.truhen_effekte set xp_boost_bis = greatest(coalesce(xp_boost_bis, now()), now()) + make_interval(mins => minuten) where user_id = p_user;
      inhalt := inhalt || jsonb_build_object('art', 'boost', 'minuten', minuten);
    elsif wurf < 70 then
      minuten := case s when 0 then 10 when 1 then 20 when 2 then 40 else 60 end;
      update public.truhen_effekte set leben_bis = greatest(coalesce(leben_bis, now()), now()) + make_interval(mins => minuten) where user_id = p_user;
      inhalt := inhalt || jsonb_build_object('art', 'leben', 'minuten', minuten);
    elsif wurf < 85 then
      update public.profile set streak_schutz = streak_schutz + 1 where id = p_user and streak_schutz < 2;
      if found then
        inhalt := inhalt || jsonb_build_object('art', 'schutz', 'menge', 1);
      else
        gs := gs + 15;
        inhalt := inhalt || jsonb_build_object('art', 'gs', 'menge', 15, 'statt', 'schutz');
      end if;
    else
      karten := karten + 1;
    end if;
  end loop;

  for i in 1..karten loop
    k := public.karte_ziehen(p_user, 'truhe', gewichte);
    if k is not null then inhalt := inhalt || jsonb_build_object('art', 'karte', 'id', k); end if;
  end loop;
  -- Karten aus Truhen sieht man schon beim Öffnen, sie lösen kein Fenster "Neue Karte" mehr aus.
  update public.karten_besitz set neu = false
    where user_id = p_user and quelle = 'truhe' and neu and erhalten_am > now() - interval '1 minute';

  if gs > 0 then perform public.gs_gutschreiben(p_user, gs, 'truhe', p_truhe.id::text); end if;
  perform set_config('mv.truhe', '', true);
  return inhalt;
end;
$$;

-- ---------------------------------------------------------------
-- 3. Truhen für tägliche Aufgaben (Trigger)
-- ---------------------------------------------------------------
create or replace function public.truhen_nach_lerntag()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.runden > 0 and (tg_op = 'INSERT' or old.runden = 0) then
    perform public.truhe_geben(new.user_id, 0, 'tag-lektion', new.tag::text);
  end if;
  if new.xp >= 300 and (tg_op = 'INSERT' or old.xp < 300) then
    perform public.truhe_geben(new.user_id, 1, 'tag-xp', new.tag::text);
  end if;
  return new;
end;
$$;
drop trigger if exists truhen_nach_lerntag on public.lerntage;
create trigger truhen_nach_lerntag after insert or update of xp, runden on public.lerntage
  for each row execute function public.truhen_nach_lerntag();

create or replace function public.truhen_nach_feedzeit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.sekunden >= 300 and (tg_op = 'INSERT' or old.sekunden < 300) then
    perform public.truhe_geben(new.user_id, 0, 'tag-feed', new.tag::text);
  end if;
  return new;
end;
$$;
drop trigger if exists truhen_nach_feedzeit on public.feed_zeit;
create trigger truhen_nach_feedzeit after insert or update of sekunden on public.feed_zeit
  for each row execute function public.truhen_nach_feedzeit();

-- Wer heute schon Ziele geschafft hat, bekommt die Truhen beim ersten Laden nachgereicht.
create or replace function public.truhen_nachreichen(p_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  heute date := (now() at time zone 'Europe/Berlin')::date;
begin
  if exists (select 1 from public.lerntage l where l.user_id = p_user and l.tag = heute and l.runden > 0) then
    perform public.truhe_geben(p_user, 0, 'tag-lektion', heute::text);
  end if;
  if exists (select 1 from public.lerntage l where l.user_id = p_user and l.tag = heute and l.xp >= 300) then
    perform public.truhe_geben(p_user, 1, 'tag-xp', heute::text);
  end if;
  if exists (select 1 from public.feed_zeit f where f.user_id = p_user and f.tag = heute and f.sekunden >= 300) then
    perform public.truhe_geben(p_user, 0, 'tag-feed', heute::text);
  end if;
end;
$$;

-- ---------------------------------------------------------------
-- 4. XP-Boost: doppelte XP, solange er läuft
--    Die Runde zählt doppelt (Liga, Lerntage, Statistik), die Differenz kommt sofort aufs Profil.
-- ---------------------------------------------------------------
create or replace function public.truhen_xp_boost()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  extra integer := new.xp;
begin
  if extra > 0 and exists (select 1 from public.truhen_effekte e where e.user_id = new.user_id and e.xp_boost_bis > now()) then
    new.xp := new.xp + extra;
    update public.profile p set xp = p.xp + extra where p.id = new.user_id;
  end if;
  return new;
end;
$$;
drop trigger if exists truhen_xp_boost on public.runden;
create trigger truhen_xp_boost before insert on public.runden
  for each row execute function public.truhen_xp_boost();
drop trigger if exists truhen_xp_boost on public.feed_antworten;
create trigger truhen_xp_boost before insert on public.feed_antworten
  for each row execute function public.truhen_xp_boost();

-- ---------------------------------------------------------------
-- 5. Funktionen für die App
-- ---------------------------------------------------------------
create or replace function public.truhen_laden()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  heute date := (now() at time zone 'Europe/Berlin')::date;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  perform public.truhen_nachreichen(uid);
  return jsonb_build_object(
    'truhen', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'stufe', t.stufe, 'quelle', t.quelle, 'erhalten_am', t.erhalten_am, 'schritt', t.schritt) order by t.erhalten_am)
      from public.truhen t where t.user_id = uid and t.geoeffnet_am is null), '[]'::jsonb),
    'verlauf', coalesce((select jsonb_agg(x order by x.geoeffnet_am desc) from (
      select t.id, t.stufe, t.start_stufe, t.quelle, t.geoeffnet_am, t.inhalt from public.truhen t
      where t.user_id = uid and t.geoeffnet_am is not null order by t.geoeffnet_am desc limit 8) x), '[]'::jsonb),
    'heute', (select jsonb_object_agg(t.quelle, true) from public.truhen t where t.user_id = uid and t.ref = heute::text and t.quelle like 'tag-%'),
    'gekauft_heute', (select count(*) from public.truhen t where t.user_id = uid and t.quelle = 'shop'
      and (t.erhalten_am at time zone 'Europe/Berlin')::date = heute),
    'xp_boost_bis', (select e.xp_boost_bis from public.truhen_effekte e where e.user_id = uid and e.xp_boost_bis > now()),
    'leben_bis', (select e.leben_bis from public.truhen_effekte e where e.user_id = uid and e.leben_bis > now())
  );
end;
$$;

create or replace function public.truhe_kaufen(p_stufe integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  heute date := (now() at time zone 'Europe/Berlin')::date;
  preis integer;
  rest integer;
  neu bigint;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  if p_stufe not between 0 and 3 then raise exception 'Unbekannte Truhe'; end if;
  preis := (array[40, 90, 200, 450])[p_stufe + 1];
  perform 1 from public.profile where id = uid for update;
  if (select count(*) from public.truhen t where t.user_id = uid and t.quelle = 'shop'
      and (t.erhalten_am at time zone 'Europe/Berlin')::date = heute) >= 2 then
    raise exception 'Du hast heute schon 2 Truhen gekauft. Morgen geht es weiter';
  end if;
  rest := public.gs_abbuchen(uid, preis, 'truhe-kauf', p_stufe::text);
  insert into public.truhen (user_id, stufe, start_stufe, quelle) values (uid, p_stufe, p_stufe, 'shop') returning id into neu;
  return jsonb_build_object('gedankenstriche', rest, 'id', neu);
end;
$$;

-- Öffnen: ohne Aufwertung, nach Ablauf der Zeit oder nach der dritten Aufgabe.
create or replace function public.truhe_oeffnen_intern(p_user uuid, p_id bigint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  t public.truhen;
  v_inhalt jsonb;
begin
  select * into t from public.truhen where id = p_id and user_id = p_user for update;
  if t.id is null then raise exception 'Diese Truhe gehört dir nicht'; end if;
  if t.geoeffnet_am is not null then
    return jsonb_build_object('offen', true, 'stufe', t.stufe, 'start_stufe', t.start_stufe, 'bonus', t.bonus, 'inhalt', t.inhalt);
  end if;
  v_inhalt := public.truhe_inhalt(p_user, t);
  update public.truhen set geoeffnet_am = now(), inhalt = v_inhalt, aufgabe = null, loesung = null, frist = null
    where id = p_id;
  return jsonb_build_object('offen', true, 'stufe', t.stufe, 'start_stufe', t.start_stufe, 'bonus', t.bonus, 'inhalt', v_inhalt);
end;
$$;

create or replace function public.truhe_oeffnen(p_id bigint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'Nicht angemeldet'; end if;
  return public.truhe_oeffnen_intern(auth.uid(), p_id);
end;
$$;

-- Erste Aufgabe holen. Läuft schon eine und ist ihre Zeit um, geht die Truhe auf.
create or replace function public.truhe_starten(p_id bigint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  t public.truhen;
  a record;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  select * into t from public.truhen where id = p_id and user_id = uid for update;
  if t.id is null then raise exception 'Diese Truhe gehört dir nicht'; end if;
  if t.geoeffnet_am is not null then return public.truhe_oeffnen_intern(uid, p_id); end if;
  if t.schritt > 0 then
    -- Wer mitten in einer Aufgabe neu lädt, bekommt keine neue Aufgabe.
    if t.frist is null or now() > t.frist + interval '1.5 seconds' then return public.truhe_oeffnen_intern(uid, p_id); end if;
    return jsonb_build_object('offen', false, 'schritt', t.schritt, 'stufe', t.stufe, 'bonus', t.bonus, 'aufgabe', t.aufgabe,
      'stellen', char_length(t.loesung::text), 'ms', greatest(0, (extract(epoch from (t.frist - now())) * 1000)::integer));
  end if;
  select * into a from public.truhe_aufgabe(1);
  update public.truhen set schritt = 1, aufgabe = a.aufgabe, loesung = a.loesung, frist = now() + interval '5 seconds', versuche = 0 where id = p_id;
  return jsonb_build_object('offen', false, 'schritt', 1, 'stufe', t.stufe, 'bonus', t.bonus, 'aufgabe', a.aufgabe, 'stellen', char_length(a.loesung::text), 'ms', 5000);
end;
$$;

-- Antwort prüfen. Falsch: nichts passiert (höchstens 8 Versuche pro Aufgabe). Richtig: Stufe hoch, nächste Aufgabe.
create or replace function public.truhe_antworten(p_id bigint, p_antwort integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  t public.truhen;
  a record;
  neu_stufe integer;
  neu_bonus integer;
  ergebnis jsonb;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  select * into t from public.truhen where id = p_id and user_id = uid for update;
  if t.id is null then raise exception 'Diese Truhe gehört dir nicht'; end if;
  if t.geoeffnet_am is not null or t.schritt = 0 or t.frist is null then return public.truhe_oeffnen_intern(uid, p_id); end if;
  if now() > t.frist + interval '1.5 seconds' then
    return jsonb_build_object('zu_spaet', true) || public.truhe_oeffnen_intern(uid, p_id);
  end if;
  if p_antwort is distinct from t.loesung then
    update public.truhen set versuche = versuche + 1 where id = p_id;
    if t.versuche + 1 >= 8 then
      return jsonb_build_object('richtig', false) || public.truhe_oeffnen_intern(uid, p_id);
    end if;
    return jsonb_build_object('offen', false, 'richtig', false, 'schritt', t.schritt, 'stufe', t.stufe, 'bonus', t.bonus);
  end if;

  neu_stufe := least(3, t.stufe + 1);
  neu_bonus := t.bonus + case when t.stufe = 3 then 1 else 0 end;
  if t.schritt >= 3 then
    update public.truhen set stufe = neu_stufe, bonus = neu_bonus where id = p_id;
    return jsonb_build_object('richtig', true) || public.truhe_oeffnen_intern(uid, p_id);
  end if;
  select * into a from public.truhe_aufgabe(t.schritt + 1);
  update public.truhen set stufe = neu_stufe, bonus = neu_bonus, schritt = t.schritt + 1, aufgabe = a.aufgabe, loesung = a.loesung,
    frist = now() + interval '5 seconds', versuche = 0 where id = p_id;
  return jsonb_build_object('offen', false, 'richtig', true, 'schritt', t.schritt + 1, 'stufe', neu_stufe, 'bonus', neu_bonus,
    'aufgabe', a.aufgabe, 'stellen', char_length(a.loesung::text), 'ms', 5000);
end;
$$;

-- ---------------------------------------------------------------
-- 6. Rechte
-- ---------------------------------------------------------------
revoke execute on function public.truhe_zufall(integer, integer) from public, anon, authenticated;
revoke execute on function public.truhe_aufgabe(integer) from public, anon, authenticated;
revoke execute on function public.truhe_geben(uuid, integer, text, text) from public, anon, authenticated;
revoke execute on function public.truhe_inhalt(uuid, public.truhen) from public, anon, authenticated;
revoke execute on function public.truhen_nach_lerntag() from public, anon, authenticated;
revoke execute on function public.truhen_nach_feedzeit() from public, anon, authenticated;
revoke execute on function public.truhen_nachreichen(uuid) from public, anon, authenticated;
revoke execute on function public.truhen_xp_boost() from public, anon, authenticated;
revoke execute on function public.truhen_badge_sperre() from public, anon, authenticated;
revoke execute on function public.truhe_oeffnen_intern(uuid, bigint) from public, anon, authenticated;

revoke execute on function public.truhen_laden() from public, anon;
revoke execute on function public.truhe_kaufen(integer) from public, anon;
revoke execute on function public.truhe_oeffnen(bigint) from public, anon;
revoke execute on function public.truhe_starten(bigint) from public, anon;
revoke execute on function public.truhe_antworten(bigint, integer) from public, anon;
grant execute on function public.truhen_laden() to authenticated;
grant execute on function public.truhe_kaufen(integer) to authenticated;
grant execute on function public.truhe_oeffnen(bigint) to authenticated;
grant execute on function public.truhe_starten(bigint) to authenticated;
grant execute on function public.truhe_antworten(bigint, integer) to authenticated;
