-- Mathe-Vorabi: Quizduell mit Elo.
-- Nach schema.sql, lernpfad.sql und 02-sozial.sql einmal im Supabase SQL Editor ausführen.
-- Löscht nichts und darf mehrfach laufen.
--
-- Ablauf eines Duells (abwechselnd, wie Quizduell):
--   4 Runden à 3 Multiple-Choice-Fragen. Wer eine Runde wählt, spielt sie zuerst,
--   danach spielt der andere dieselben Fragen. Runde 1 und 3 wählt, wer herausfordert,
--   Runde 2 und 4 der Gegner.
-- Elo: Start 1000. In den ersten 10 Duellen K = 40, danach K = 20.
-- XP: 5 pro richtiger Duellfrage, am Ende +20 für einen Sieg, +10 für ein Unentschieden.

-- ---------------------------------------------------------------
-- 1. Elo und Bilanz im Profil
-- ---------------------------------------------------------------
alter table public.profile
  add column if not exists elo integer not null default 1000,
  add column if not exists duelle integer not null default 0,
  add column if not exists siege integer not null default 0,
  add column if not exists remis integer not null default 0,
  add column if not exists niederlagen integer not null default 0;

-- ---------------------------------------------------------------
-- 2. Duelle
-- ---------------------------------------------------------------
create table if not exists public.duelle (
  id bigint generated always as identity primary key,
  spieler_a uuid not null references public.profile (id) on delete cascade,  -- fordert heraus
  spieler_b uuid not null references public.profile (id) on delete cascade,  -- wird herausgefordert
  status text not null default 'laeuft'
    check (status in ('laeuft', 'fertig', 'abgelehnt', 'aufgegeben', 'abgelaufen')),
  am_zug uuid,
  -- [{"kategorie": "ableitung", "fragen": ["ab-2:0", "ab-3:1", "ab-5:0"]}, ...]
  runden jsonb not null default '[]'::jsonb,
  -- Pro Spieler eine Liste von Runden, jede Runde drei Wahrheitswerte: [[true,false,true], ...]
  antworten_a jsonb not null default '[]'::jsonb,
  antworten_b jsonb not null default '[]'::jsonb,
  punkte_a integer not null default 0,
  punkte_b integer not null default 0,
  sieger uuid,
  aufgegeben_von uuid,
  elo_a_vorher integer,
  elo_b_vorher integer,
  elo_a_nachher integer,
  elo_b_nachher integer,
  erstellt_am timestamptz not null default now(),
  aktualisiert_am timestamptz not null default now(),
  check (spieler_a <> spieler_b)
);
create index if not exists duelle_a on public.duelle (spieler_a, aktualisiert_am desc);
create index if not exists duelle_b on public.duelle (spieler_b, aktualisiert_am desc);
-- Zwischen zwei Leuten läuft höchstens ein Duell gleichzeitig.
create unique index if not exists duelle_ein_laufendes_pro_paar on public.duelle
  (least(spieler_a, spieler_b), greatest(spieler_a, spieler_b)) where status = 'laeuft';

alter table public.duelle enable row level security;
drop policy if exists "Eigene Duelle lesen" on public.duelle;
create policy "Eigene Duelle lesen" on public.duelle
  for select to authenticated
  using ((select auth.uid()) in (spieler_a, spieler_b));

revoke all on public.duelle from anon, authenticated;
grant select on public.duelle to authenticated;

-- ---------------------------------------------------------------
-- 3. Hilfsfunktionen (nicht von außen aufrufbar)
-- ---------------------------------------------------------------
create or replace function public.duell_fragen_pruefen(p_kategorie text, p_fragen text[])
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
begin
  if p_kategorie is null or p_kategorie !~ '^[a-z0-9-]{1,64}$' then
    raise exception 'Ungültige Kategorie';
  end if;
  if p_fragen is null or coalesce(array_length(p_fragen, 1), 0) <> 3
     or exists (select 1 from unnest(p_fragen) f where f is null or f !~ '^[a-z0-9-]{1,64}:[0-9]{1,3}$') then
    raise exception 'Eine Duellrunde braucht genau 3 Fragen';
  end if;
  return jsonb_build_object('kategorie', p_kategorie, 'fragen', to_jsonb(p_fragen));
end;
$$;

-- Wertet ein Duell aus: Elo, Bilanz und Bonus-XP. p_ergebnis_a: 1 Sieg A, 0.5 Remis, 0 Sieg B.
-- p_mit_elo = false bei Duellen, die nie richtig angefangen haben.
create or replace function public.duell_werten(p_duell bigint, p_status text, p_ergebnis_a numeric, p_mit_elo boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  d public.duelle;
  pa public.profile;
  pb public.profile;
  erwartet_a numeric;
  ka integer;
  kb integer;
  neu_a integer;
  neu_b integer;
begin
  select * into d from public.duelle where id = p_duell for update;

  if not p_mit_elo then
    update public.duelle set status = p_status, am_zug = null, aktualisiert_am = now() where id = p_duell;
    return;
  end if;

  -- Profile in fester Reihenfolge sperren, damit sich zwei gleichzeitige Auswertungen nicht blockieren.
  perform 1 from public.profile where id in (d.spieler_a, d.spieler_b) order by id for update;
  select * into pa from public.profile where id = d.spieler_a;
  select * into pb from public.profile where id = d.spieler_b;

  erwartet_a := 1 / (1 + power(10::numeric, (pb.elo - pa.elo) / 400.0));
  ka := case when pa.duelle < 10 then 40 else 20 end;
  kb := case when pb.duelle < 10 then 40 else 20 end;
  neu_a := round(pa.elo + ka * (p_ergebnis_a - erwartet_a));
  neu_b := round(pb.elo + kb * ((1 - p_ergebnis_a) - (1 - erwartet_a)));

  update public.profile set
    elo = neu_a,
    duelle = duelle + 1,
    siege = siege + (p_ergebnis_a = 1)::int,
    remis = remis + (p_ergebnis_a = 0.5)::int,
    niederlagen = niederlagen + (p_ergebnis_a = 0)::int,
    xp = xp + case when p_ergebnis_a = 1 then 20 when p_ergebnis_a = 0.5 then 10 else 0 end
  where id = d.spieler_a;

  update public.profile set
    elo = neu_b,
    duelle = duelle + 1,
    siege = siege + (p_ergebnis_a = 0)::int,
    remis = remis + (p_ergebnis_a = 0.5)::int,
    niederlagen = niederlagen + (p_ergebnis_a = 1)::int,
    xp = xp + case when p_ergebnis_a = 0 then 20 when p_ergebnis_a = 0.5 then 10 else 0 end
  where id = d.spieler_b;

  update public.duelle set
    status = p_status,
    am_zug = null,
    sieger = case when p_ergebnis_a = 1 then d.spieler_a when p_ergebnis_a = 0 then d.spieler_b end,
    elo_a_vorher = pa.elo, elo_b_vorher = pb.elo,
    elo_a_nachher = neu_a, elo_b_nachher = neu_b,
    aktualisiert_am = now()
  where id = p_duell;
end;
$$;

-- ---------------------------------------------------------------
-- 4. Duell starten: wählt die erste Kategorie und spielt danach Runde 1
-- ---------------------------------------------------------------
create or replace function public.duell_starten(p_gegner uuid, p_kategorie text, p_fragen text[])
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  runde jsonb;
  neue_id bigint;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  if p_gegner is null or p_gegner = uid then raise exception 'Du kannst dich nicht selbst herausfordern'; end if;
  if not exists (select 1 from public.profile where id = p_gegner) then raise exception 'Diese Person gibt es im Kurs nicht'; end if;
  runde := public.duell_fragen_pruefen(p_kategorie, p_fragen);

  if exists (select 1 from public.duelle d where d.status = 'laeuft'
             and least(d.spieler_a, d.spieler_b) = least(uid, p_gegner)
             and greatest(d.spieler_a, d.spieler_b) = greatest(uid, p_gegner)) then
    raise exception 'Mit dieser Person läuft schon ein Duell';
  end if;
  if (select count(*) from public.duelle d where d.spieler_a = uid and d.status = 'laeuft') >= 10 then
    raise exception 'Du hast schon 10 offene Herausforderungen';
  end if;

  insert into public.duelle (spieler_a, spieler_b, am_zug, runden)
  values (uid, p_gegner, uid, jsonb_build_array(runde))
  returning id into neue_id;
  return neue_id;
end;
$$;

-- ---------------------------------------------------------------
-- 5. Eine Runde spielen: drei Ergebnisse eintragen, Zug weitergeben
-- ---------------------------------------------------------------
create or replace function public.duell_runde_spielen(p_duell bigint, p_ergebnisse boolean[])
returns table (xp integer, am_zug uuid, status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  d public.duelle;
  ich_a boolean;
  meine jsonb;
  andere jsonb;
  anzahl_runden integer;
  richtige integer;
  naechster uuid;
  pa integer;
  pb integer;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  if p_ergebnisse is null or coalesce(array_length(p_ergebnisse, 1), 0) <> 3
     or array_position(p_ergebnisse, null) is not null then
    raise exception 'Eine Duellrunde hat genau 3 Ergebnisse';
  end if;

  select * into d from public.duelle where id = p_duell for update;
  if not found or uid not in (d.spieler_a, d.spieler_b) then raise exception 'Dieses Duell gibt es nicht'; end if;
  if d.status <> 'laeuft' then raise exception 'Dieses Duell ist schon vorbei'; end if;
  if d.am_zug is distinct from uid then raise exception 'Du bist gerade nicht dran'; end if;

  ich_a := uid = d.spieler_a;
  meine := case when ich_a then d.antworten_a else d.antworten_b end;
  andere := case when ich_a then d.antworten_b else d.antworten_a end;
  anzahl_runden := jsonb_array_length(d.runden);
  if jsonb_array_length(meine) >= anzahl_runden then raise exception 'Wähle zuerst die nächste Kategorie'; end if;

  meine := meine || jsonb_build_array(to_jsonb(p_ergebnisse));
  richtige := (select count(*) from unnest(p_ergebnisse) e where e);

  -- Wer ist als Nächstes dran?
  if jsonb_array_length(meine) < anzahl_runden then
    naechster := uid;                                   -- noch eine offene Runde für mich
  elsif jsonb_array_length(andere) < anzahl_runden then
    naechster := case when ich_a then d.spieler_b else d.spieler_a end;
  elsif anzahl_runden < 4 then
    -- Beide sind durch: wer die nächste Runde wählt. Runde 1 und 3: A, Runde 2 und 4: B.
    naechster := case when (anzahl_runden + 1) % 2 = 1 then d.spieler_a else d.spieler_b end;
  else
    naechster := null;                                  -- alle 4 Runden gespielt
  end if;

  if ich_a then
    update public.duelle set antworten_a = meine, punkte_a = punkte_a + richtige, am_zug = naechster, aktualisiert_am = now()
    where id = p_duell returning punkte_a, punkte_b into pa, pb;
  else
    update public.duelle set antworten_b = meine, punkte_b = punkte_b + richtige, am_zug = naechster, aktualisiert_am = now()
    where id = p_duell returning punkte_a, punkte_b into pa, pb;
  end if;

  -- Eine Duellrunde zählt als gelernte Runde (Streak) und gibt 5 XP pro richtiger Antwort.
  insert into public.runden (user_id, thema, richtig, gesamt, xp)
  values (uid, 'duell', richtige, 3, richtige * 5);
  update public.profile p set xp = p.xp + richtige * 5 where p.id = uid;

  if naechster is null then
    perform public.duell_werten(p_duell, 'fertig', case when pa > pb then 1 when pa < pb then 0 else 0.5 end, true);
  end if;

  return query
    select p.xp, d2.am_zug, d2.status
    from public.profile p, public.duelle d2
    where p.id = uid and d2.id = p_duell;
end;
$$;

-- ---------------------------------------------------------------
-- 6. Nächste Kategorie wählen (danach spielt man sie gleich)
-- ---------------------------------------------------------------
create or replace function public.duell_runde_waehlen(p_duell bigint, p_kategorie text, p_fragen text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  d public.duelle;
  runde jsonb;
  anzahl integer;
  waehler uuid;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  runde := public.duell_fragen_pruefen(p_kategorie, p_fragen);

  select * into d from public.duelle where id = p_duell for update;
  if not found or uid not in (d.spieler_a, d.spieler_b) then raise exception 'Dieses Duell gibt es nicht'; end if;
  if d.status <> 'laeuft' then raise exception 'Dieses Duell ist schon vorbei'; end if;
  if d.am_zug is distinct from uid then raise exception 'Du bist gerade nicht dran'; end if;

  anzahl := jsonb_array_length(d.runden);
  if anzahl >= 4 then raise exception 'Alle Runden sind schon gewählt'; end if;
  if jsonb_array_length(d.antworten_a) < anzahl or jsonb_array_length(d.antworten_b) < anzahl then
    raise exception 'Erst müssen beide die aktuelle Runde spielen';
  end if;
  waehler := case when (anzahl + 1) % 2 = 1 then d.spieler_a else d.spieler_b end;
  if waehler <> uid then raise exception 'Die nächste Kategorie wählt dein Gegner'; end if;
  if exists (select 1 from jsonb_array_elements(d.runden) r where r ->> 'kategorie' = p_kategorie) then
    raise exception 'Diese Kategorie gab es in diesem Duell schon';
  end if;

  update public.duelle set runden = runden || jsonb_build_array(runde), aktualisiert_am = now() where id = p_duell;
end;
$$;

-- ---------------------------------------------------------------
-- 7. Ablehnen oder aufgeben
--    Hat der Gegner noch keine Runde gespielt, endet das Duell ohne Wertung (abgelehnt).
--    Sonst verliert, wer aufgibt, und Elo wird verrechnet.
-- ---------------------------------------------------------------
create or replace function public.duell_aufgeben(p_duell bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  d public.duelle;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  select * into d from public.duelle where id = p_duell for update;
  if not found or uid not in (d.spieler_a, d.spieler_b) then raise exception 'Dieses Duell gibt es nicht'; end if;
  if d.status <> 'laeuft' then raise exception 'Dieses Duell ist schon vorbei'; end if;

  if jsonb_array_length(d.antworten_b) = 0 then
    perform public.duell_werten(p_duell, 'abgelehnt', 0.5, false);
  else
    update public.duelle set aufgegeben_von = uid where id = p_duell;
    perform public.duell_werten(p_duell, 'aufgegeben', case when uid = d.spieler_a then 0 else 1 end, true);
  end if;
end;
$$;

-- ---------------------------------------------------------------
-- 8. Gegner meldet sich 3 Tage nicht: Sieg einfordern
-- ---------------------------------------------------------------
create or replace function public.duell_zeit_abgelaufen(p_duell bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  d public.duelle;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  select * into d from public.duelle where id = p_duell for update;
  if not found or uid not in (d.spieler_a, d.spieler_b) then raise exception 'Dieses Duell gibt es nicht'; end if;
  if d.status <> 'laeuft' then raise exception 'Dieses Duell ist schon vorbei'; end if;
  if d.am_zug is null or d.am_zug = uid then raise exception 'Du bist selbst dran'; end if;
  if d.aktualisiert_am > now() - interval '3 days' then raise exception 'Dein Gegner hat noch Zeit'; end if;

  if jsonb_array_length(d.antworten_b) = 0 then
    perform public.duell_werten(p_duell, 'abgelaufen', 0.5, false);
  else
    perform public.duell_werten(p_duell, 'abgelaufen', case when d.am_zug = d.spieler_a then 0 else 1 end, true);
  end if;
end;
$$;

-- ---------------------------------------------------------------
-- 9. Rechte
-- ---------------------------------------------------------------
revoke execute on function public.duell_fragen_pruefen(text, text[]) from public, anon, authenticated;
revoke execute on function public.duell_werten(bigint, text, numeric, boolean) from public, anon, authenticated;
revoke execute on function public.duell_starten(uuid, text, text[]) from public, anon;
revoke execute on function public.duell_runde_spielen(bigint, boolean[]) from public, anon;
revoke execute on function public.duell_runde_waehlen(bigint, text, text[]) from public, anon;
revoke execute on function public.duell_aufgeben(bigint) from public, anon;
revoke execute on function public.duell_zeit_abgelaufen(bigint) from public, anon;
grant execute on function public.duell_starten(uuid, text, text[]) to authenticated;
grant execute on function public.duell_runde_spielen(bigint, boolean[]) to authenticated;
grant execute on function public.duell_runde_waehlen(bigint, text, text[]) to authenticated;
grant execute on function public.duell_aufgeben(bigint) to authenticated;
grant execute on function public.duell_zeit_abgelaufen(bigint) to authenticated;

-- Damit die App Duelle sofort sieht, wenn der Gegner gespielt hat.
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'duelle') then
    alter publication supabase_realtime add table public.duelle;
  end if;
end;
$$;
