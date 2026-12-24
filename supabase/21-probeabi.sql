-- Mathe-Vorabi, Teil 21: Probeabitur.
-- Nach den anderen Skripten (bis 18-truhen.sql) einmal im Supabase SQL Editor ausführen.
-- Es löscht nichts und darf mehrfach laufen.
--
-- Neu:
--   probeabi_versuche     eine Zeile pro geschriebener Prüfung. Nur die Person selbst sieht ihre Zeilen.
--   probeabi_starten      merkt sich die Startzeit.
--   probeabi_beenden      speichert Punkte und XP: 3 XP pro BE, höchstens 2 BE pro Minute seit dem Start,
--                         dieselbe Prüfung gibt nur einmal in 7 Tagen XP.
--   probeabi_liste        eigenen Versuch in der Kurs-Bestenliste zeigen oder herausnehmen (freiwillig).
--   probeabi_bestenliste  nur Eingetragene, nur der Anteil der von der App geprüften Punkte. Notenpunkte stehen nirgends.
--   Achievement „Generalprobe“.

create table if not exists public.probeabi_versuche (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  pruefung text not null check (pruefung ~ '^p[0-9]{1,2}$'),
  art text not null check (art in ('voll', 'kurz')),
  gestartet_am timestamptz not null default now(),
  beendet_am timestamptz,
  be integer,
  auto_be integer,
  auto_max integer,
  pausiert boolean not null default false,
  erster boolean not null default false,
  in_liste boolean not null default false,
  xp integer
);
create index if not exists probeabi_nutzer on public.probeabi_versuche (user_id, pruefung, art);

alter table public.probeabi_versuche enable row level security;
drop policy if exists "Eigene Prüfungen lesen" on public.probeabi_versuche;
create policy "Eigene Prüfungen lesen" on public.probeabi_versuche
  for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.probeabi_versuche from anon, authenticated;
grant select on public.probeabi_versuche to authenticated;

create or replace function public.probeabi_starten(p_pruefung text, p_art text)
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
  if p_pruefung !~ '^p[0-9]{1,2}$' or p_art not in ('voll', 'kurz') then raise exception 'Unbekannte Prüfung'; end if;
  -- Abgebrochene Versuche aufräumen
  delete from public.probeabi_versuche v
    where v.user_id = uid and v.beendet_am is null and v.gestartet_am < now() - interval '60 days';
  if (select count(*) from public.probeabi_versuche v where v.user_id = uid and v.gestartet_am > now() - interval '1 day') >= 30 then
    raise exception 'Heute schon zu viele Prüfungen gestartet';
  end if;
  insert into public.probeabi_versuche (user_id, pruefung, art) values (uid, p_pruefung, p_art) returning id into neu;
  return neu;
end;
$$;

create or replace function public.probeabi_beenden(p_id bigint, p_be integer, p_auto integer, p_auto_max integer, p_richtig integer, p_gesamt integer, p_pausiert boolean)
returns table (xp integer, gutschrift integer, listbar boolean, sperre boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  v public.probeabi_versuche;
  maxbe integer;
  gut integer;
  gesperrt boolean;
  erst boolean;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  -- Versuche einer Person nacheinander auswerten, sonst gäbe es XP doppelt.
  perform 1 from public.profile p where p.id = uid for update;
  select * into v from public.probeabi_versuche x where x.id = p_id and x.user_id = uid for update;
  if v.id is null then raise exception 'Prüfung unbekannt'; end if;
  if v.beendet_am is not null then
    -- Schon gespeichert, die Antwort kam nur nicht an.
    return query select p.xp, v.xp, v.erster and not v.pausiert, false from public.profile p where p.id = uid;
    return;
  end if;
  maxbe := case v.art when 'voll' then 100 else 20 end;
  if p_be is null or p_be not between 0 and maxbe
     or p_auto_max is null or p_auto_max not between 1 and maxbe
     or p_auto is null or p_auto not between 0 and least(p_auto_max, p_be)
     or p_gesamt is null or p_gesamt not between 1 and 80
     or p_richtig is null or p_richtig not between 0 and p_gesamt then
    raise exception 'Ungültiges Ergebnis';
  end if;

  gesperrt := exists (select 1 from public.probeabi_versuche x
    where x.user_id = uid and x.pruefung = v.pruefung and x.art = v.art and x.xp > 0 and x.beendet_am > now() - interval '7 days');
  erst := not exists (select 1 from public.probeabi_versuche x
    where x.user_id = uid and x.pruefung = v.pruefung and x.art = v.art and x.beendet_am is not null);
  gut := case when gesperrt then 0
    else 3 * least(p_be, 2 * ceil(least(extract(epoch from now() - v.gestartet_am) / 60, 1000))::integer) end;

  update public.probeabi_versuche x
    set beendet_am = now(), be = p_be, auto_be = p_auto, auto_max = p_auto_max,
        pausiert = coalesce(p_pausiert, false), erster = erst, xp = gut
    where x.id = v.id;

  if p_richtig > 0 then
    insert into public.runden (user_id, thema, richtig, gesamt, xp) values (uid, 'probeabi', p_richtig, p_gesamt, gut);
  end if;

  return query
    update public.profile p set xp = p.xp + gut where p.id = uid
    returning p.xp, gut, (erst and not coalesce(p_pausiert, false)), gesperrt;
end;
$$;

create or replace function public.probeabi_liste(p_id bigint, p_an boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  update public.probeabi_versuche v set in_liste = coalesce(p_an, false)
    where v.id = p_id and v.user_id = uid and v.beendet_am is not null and v.erster and not v.pausiert;
  if not found then raise exception 'Dieser Versuch zählt nicht für die Bestenliste'; end if;
  return coalesce(p_an, false);
end;
$$;

-- Bester eingetragener Versuch pro Person.
create or replace function public.probeabi_bestenliste(p_art text)
returns table (user_id uuid, name text, avatar_pfad text, ausgeruestet jsonb, pruefung text, anteil integer)
language sql
stable
security definer
set search_path = ''
as $$
  select b.user_id, p.name, p.avatar_pfad, to_jsonb(p.ausgeruestet), b.pruefung, b.anteil
  from (
    select distinct on (v.user_id) v.user_id, v.pruefung, round(100.0 * v.auto_be / v.auto_max)::integer as anteil, v.beendet_am
    from public.probeabi_versuche v
    where v.art = p_art and v.in_liste and v.beendet_am is not null
    order by v.user_id, round(100.0 * v.auto_be / v.auto_max) desc, v.beendet_am asc
  ) b
  join public.profile p on p.id = b.user_id
  where auth.uid() is not null
  order by b.anteil desc, b.beendet_am asc;
$$;

revoke execute on function public.probeabi_starten(text, text) from public, anon;
revoke execute on function public.probeabi_beenden(bigint, integer, integer, integer, integer, integer, boolean) from public, anon;
revoke execute on function public.probeabi_liste(bigint, boolean) from public, anon;
revoke execute on function public.probeabi_bestenliste(text) from public, anon;
grant execute on function public.probeabi_starten(text, text) to authenticated;
grant execute on function public.probeabi_beenden(bigint, integer, integer, integer, integer, integer, boolean) to authenticated;
grant execute on function public.probeabi_liste(bigint, boolean) to authenticated;
grant execute on function public.probeabi_bestenliste(text) to authenticated;

-- ---------------------------------------------------------------
-- Achievement „Generalprobe“: volle Prüfung ohne Pause mit mindestens 5 Notenpunkten (45 BE)
-- ---------------------------------------------------------------
-- PROBEABI-ANFANG (erzeugt von werkzeuge/erfolge-sql.js, nicht von Hand ändern)
insert into public.erfolge_katalog (erfolg, stufe, metrik, schwelle, belohnung, badge) values
  ('generalprobe', 1, 'probeabi', 1, 75, true)
on conflict (erfolg, stufe) do update set metrik = excluded.metrik, schwelle = excluded.schwelle, belohnung = excluded.belohnung, badge = excluded.badge;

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
    'probeabi', (select count(*) from public.probeabi_versuche v where v.user_id = p_user and v.art = 'voll' and v.beendet_am is not null and not v.pausiert and v.be >= 45),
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
-- PROBEABI-ENDE
