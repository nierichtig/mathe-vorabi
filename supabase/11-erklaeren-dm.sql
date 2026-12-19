-- Mathe-Vorabi, Teil 11: Erklär-Feed, DM-Einstellungen, anonyme Fragen, App-Farbpaletten.
-- Läuft NACH allen anderen Skripten (schema bis 10-profil). Einmal komplett im Supabase SQL Editor ausführen.
-- Es löscht nichts und darf mehrfach laufen.
--
-- Neu:
--   erklaerungen, erklaer_bewertungen   Erklär-Feed: Thema in eigenen Worten erklären, drei andere bewerten.
--   profile.dm_modus, dm_anonym          Wer darf mir schreiben (alle, niemand, alle außer gesperrten), anonyme Fragen ja/nein.
--   dm_sperren                           Personen, die mir nicht schreiben dürfen.
--   anonym_faeden, anonym_nachrichten    Anonyme Fragen: der Empfänger sieht nie, wer fragt.
--   Shop-Art appfarbe                    Farbpaletten für die ganze App (Platz appfarbe).

-- ---------------------------------------------------------------
-- 1. DM-Einstellungen
-- ---------------------------------------------------------------
alter table public.profile add column if not exists dm_modus text not null default 'alle';
alter table public.profile add column if not exists dm_anonym boolean not null default true;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profile_dm_modus_check') then
    alter table public.profile add constraint profile_dm_modus_check check (dm_modus in ('alle', 'niemand', 'ausgewaehlte'));
  end if;
end;
$$;
revoke update on public.profile from authenticated;
grant update (name, avatar_pfad, statistik_privat, dm_modus, dm_anonym) on public.profile to authenticated;

create table if not exists public.dm_sperren (
  user_id uuid not null default auth.uid() references public.profile (id) on delete cascade,
  gesperrt uuid not null references public.profile (id) on delete cascade,
  erstellt_am timestamptz not null default now(),
  primary key (user_id, gesperrt),
  check (user_id <> gesperrt)
);
alter table public.dm_sperren enable row level security;
drop policy if exists "Eigene Sperren lesen" on public.dm_sperren;
create policy "Eigene Sperren lesen" on public.dm_sperren
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Eigene Sperren anlegen" on public.dm_sperren;
create policy "Eigene Sperren anlegen" on public.dm_sperren
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "Eigene Sperren löschen" on public.dm_sperren;
create policy "Eigene Sperren löschen" on public.dm_sperren
  for delete to authenticated using (user_id = (select auth.uid()));
revoke all on public.dm_sperren from anon, authenticated;
grant select, delete on public.dm_sperren to authenticated;
grant insert (gesperrt) on public.dm_sperren to authenticated;

-- Darf p_von an p_an schreiben? (anonym = als anonyme Frage)
create or replace function public.dm_erlaubt(p_von uuid, p_an uuid, p_anonym boolean default false)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select case
      when p.dm_modus = 'niemand' then false
      when p_anonym and not p.dm_anonym then false
      when exists (select 1 from public.dm_sperren s where s.user_id = p_an and s.gesperrt = p_von) then false
      else true
    end
    from public.profile p where p.id = p_an
  ), false);
$$;
revoke execute on function public.dm_erlaubt(uuid, uuid, boolean) from public, anon, authenticated;

-- Für die App: darf ich dieser Person schreiben?
create or replace function public.dm_darf(p_an uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'normal', public.dm_erlaubt(auth.uid(), p_an, false),
    'anonym', public.dm_erlaubt(auth.uid(), p_an, true)
  );
$$;
revoke execute on function public.dm_darf(uuid) from public, anon;
grant execute on function public.dm_darf(uuid) to authenticated;

-- Gesperrte Nachrichten gar nicht erst speichern.
create or replace function public.nachrichten_bremse()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.nachrichten n
      where n.von = new.von and n.gesendet_am > now() - interval '1 minute') >= 20 then
    raise exception 'Zu viele Nachrichten';
  end if;
  if not public.dm_erlaubt(new.von, new.an, false) then
    raise exception 'Diese Person empfängt keine Nachrichten von dir';
  end if;
  return new;
end;
$$;
revoke execute on function public.nachrichten_bremse() from public, anon, authenticated;

-- ---------------------------------------------------------------
-- 2. Anonyme Fragen
--    Nur über die Funktionen unten erreichbar, damit niemand die Spalte "fragender" lesen kann.
-- ---------------------------------------------------------------
create table if not exists public.anonym_faeden (
  id bigint generated always as identity primary key,
  fragender uuid not null references public.profile (id) on delete cascade,
  an uuid not null references public.profile (id) on delete cascade,
  erstellt_am timestamptz not null default now(),
  check (fragender <> an)
);
create index if not exists anonym_faeden_an on public.anonym_faeden (an);
create index if not exists anonym_faeden_fragender on public.anonym_faeden (fragender);

create table if not exists public.anonym_nachrichten (
  id bigint generated always as identity primary key,
  faden bigint not null references public.anonym_faeden (id) on delete cascade,
  vom_fragenden boolean not null,
  text text check (text is null or char_length(trim(text)) between 1 and 1000),
  aufgabe jsonb check (aufgabe is null or (jsonb_typeof(aufgabe) = 'object' and pg_column_size(aufgabe) <= 8000)),
  gesendet_am timestamptz not null default now(),
  gelesen_am timestamptz,
  check (text is not null or aufgabe is not null)
);
create index if not exists anonym_nachrichten_faden on public.anonym_nachrichten (faden, gesendet_am);
alter table public.anonym_faeden enable row level security;
alter table public.anonym_nachrichten enable row level security;
revoke all on public.anonym_faeden from anon, authenticated;
revoke all on public.anonym_nachrichten from anon, authenticated;

-- Senden: p_faden null = neue anonyme Frage an p_an. Sonst Antwort im Faden (von beiden Seiten).
create or replace function public.anonym_senden(p_faden bigint, p_an uuid, p_text text, p_aufgabe jsonb)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  f public.anonym_faeden;
  fid bigint;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  if (select count(*) from public.anonym_nachrichten n join public.anonym_faeden a on a.id = n.faden
      where ((a.fragender = uid and n.vom_fragenden) or (a.an = uid and not n.vom_fragenden))
        and n.gesendet_am > now() - interval '1 minute') >= 20 then
    raise exception 'Zu viele Nachrichten';
  end if;
  if p_faden is null then
    if p_an is null or p_an = uid then raise exception 'Unbekannter Empfänger'; end if;
    if not public.dm_erlaubt(uid, p_an, true) then raise exception 'Diese Person empfängt keine anonymen Fragen'; end if;
    insert into public.anonym_faeden (fragender, an) values (uid, p_an) returning id into fid;
    insert into public.anonym_nachrichten (faden, vom_fragenden, text, aufgabe)
      values (fid, true, nullif(trim(p_text), ''), p_aufgabe);
    return fid;
  end if;
  select * into f from public.anonym_faeden where id = p_faden;
  if f.id is null or (f.fragender <> uid and f.an <> uid) then raise exception 'Unbekannter Faden'; end if;
  -- Der Fragende braucht weiter die Erlaubnis des Empfängers, der Empfänger darf immer antworten.
  if f.fragender = uid and not public.dm_erlaubt(uid, f.an, true) then
    raise exception 'Diese Person empfängt keine anonymen Fragen';
  end if;
  insert into public.anonym_nachrichten (faden, vom_fragenden, text, aufgabe)
    values (f.id, f.fragender = uid, nullif(trim(p_text), ''), p_aufgabe);
  return f.id;
end;
$$;

-- Alle meine anonymen Fäden mit Nachrichten. partner ist nur für den Fragenden sichtbar.
create or replace function public.anonym_laden()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', a.id,
    'ich_frage', a.fragender = auth.uid(),
    'partner', case when a.fragender = auth.uid() then a.an else null end,
    'nachrichten', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', n.id, 'eigen', n.vom_fragenden = (a.fragender = auth.uid()),
        'text', n.text, 'aufgabe', n.aufgabe, 'gesendet_am', n.gesendet_am, 'gelesen_am', n.gelesen_am
      ) order by n.gesendet_am), '[]'::jsonb)
      from public.anonym_nachrichten n where n.faden = a.id
    )
  ) order by a.erstellt_am desc), '[]'::jsonb)
  from public.anonym_faeden a
  where a.fragender = auth.uid() or a.an = auth.uid();
$$;

create or replace function public.anonym_gelesen(p_faden bigint)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.anonym_nachrichten n set gelesen_am = now()
  from public.anonym_faeden a
  where n.faden = a.id and a.id = p_faden and n.gelesen_am is null
    and ((a.an = auth.uid() and n.vom_fragenden) or (a.fragender = auth.uid() and not n.vom_fragenden));
$$;

revoke execute on function public.anonym_senden(bigint, uuid, text, jsonb) from public, anon;
revoke execute on function public.anonym_laden() from public, anon;
revoke execute on function public.anonym_gelesen(bigint) from public, anon;
grant execute on function public.anonym_senden(bigint, uuid, text, jsonb) to authenticated;
grant execute on function public.anonym_laden() to authenticated;
grant execute on function public.anonym_gelesen(bigint) to authenticated;

-- ---------------------------------------------------------------
-- 3. Erklär-Feed
--    Wer erklärt, bekommt 30 XP, wenn nach drei Bewertungen die Mehrheit bei allen drei
--    Fragen (richtig, vollständig, verständlich) Ja sagt. Jede der drei Bewertungen bringt
--    dann 3 XP. XP stehen in runden (Thema erklaeren/bewerten) und zählen so für Liga und Statistik.
-- ---------------------------------------------------------------
create table if not exists public.erklaerungen (
  id bigint generated always as identity primary key,
  autor uuid not null references public.profile (id) on delete cascade,
  einheit text not null check (einheit ~ '^[a-z0-9-]{1,40}$'),
  titel text not null check (char_length(trim(titel)) between 3 and 80),
  text text not null check (char_length(trim(text)) between 40 and 2000),
  audio_pfad text check (audio_pfad is null or char_length(audio_pfad) <= 200),
  vorgaenger bigint references public.erklaerungen (id) on delete set null,
  status text not null default 'offen' check (status in ('offen', 'gut', 'nicht_gut')),
  runde bigint,
  erstellt_am timestamptz not null default now()
);
create index if not exists erklaerungen_zeit on public.erklaerungen (erstellt_am desc);
create index if not exists erklaerungen_autor on public.erklaerungen (autor);

create table if not exists public.erklaer_bewertungen (
  erklaerung bigint not null references public.erklaerungen (id) on delete cascade,
  bewerter uuid not null references public.profile (id) on delete cascade,
  richtig boolean not null,
  vollstaendig boolean not null,
  verstaendlich boolean not null,
  vorschlag text check (vorschlag is null or char_length(trim(vorschlag)) between 1 and 600),
  runde bigint,
  erstellt_am timestamptz not null default now(),
  primary key (erklaerung, bewerter)
);

alter table public.erklaerungen enable row level security;
alter table public.erklaer_bewertungen enable row level security;
drop policy if exists "Angemeldete lesen Erklärungen" on public.erklaerungen;
create policy "Angemeldete lesen Erklärungen" on public.erklaerungen for select to authenticated using (true);
drop policy if exists "Angemeldete lesen Bewertungen" on public.erklaer_bewertungen;
create policy "Angemeldete lesen Bewertungen" on public.erklaer_bewertungen for select to authenticated using (true);
revoke all on public.erklaerungen from anon, authenticated;
revoke all on public.erklaer_bewertungen from anon, authenticated;
grant select on public.erklaerungen to authenticated;
grant select on public.erklaer_bewertungen to authenticated;

-- Neue Erklärung (oder überarbeitete Fassung mit p_vorgaenger).
create or replace function public.erklaerung_schreiben(p_einheit text, p_titel text, p_text text, p_audio text default null, p_vorgaenger bigint default null)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  v public.erklaerungen;
  rid bigint;
  eid bigint;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  if (select count(*) from public.erklaerungen e where e.autor = uid and e.erstellt_am > now() - interval '1 day') >= 5 then
    raise exception 'Höchstens 5 Erklärungen pro Tag';
  end if;
  if p_audio is not null and p_audio !~ ('^' || uid::text || '/[a-z0-9-]{1,60}\.(webm|ogg|mp4|m4a)$') then
    raise exception 'Ungültige Aufnahme';
  end if;
  if p_vorgaenger is not null then
    select * into v from public.erklaerungen where id = p_vorgaenger;
    if v.id is null or v.autor <> uid then raise exception 'Unbekannte Erklärung'; end if;
    if v.status <> 'nicht_gut' then raise exception 'Nur Erklärungen mit Verbesserungsbedarf lassen sich überarbeiten'; end if;
    if v.vorgaenger is not null or exists (select 1 from public.erklaerungen e where e.vorgaenger = v.id) then
      raise exception 'Diese Erklärung wurde schon überarbeitet';
    end if;
    p_einheit := v.einheit;
  end if;
  -- Leere Runde, damit der Tag für den Streak zählt. Die XP kommen nach der dritten Bewertung dazu.
  insert into public.runden (user_id, thema, richtig, gesamt, xp) values (uid, 'erklaeren', 0, 0, 0) returning id into rid;
  insert into public.erklaerungen (autor, einheit, titel, text, audio_pfad, vorgaenger, runde)
    values (uid, p_einheit, trim(p_titel), trim(p_text), p_audio, p_vorgaenger, rid)
    returning id into eid;
  return eid;
end;
$$;

-- Bewerten. Nach der dritten Bewertung steht das Ergebnis fest und die XP werden verteilt.
create or replace function public.erklaerung_bewerten(p_erklaerung bigint, p_richtig boolean, p_vollstaendig boolean, p_verstaendlich boolean, p_vorschlag text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  e public.erklaerungen;
  rid bigint;
  anzahl integer;
  gut boolean;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  select * into e from public.erklaerungen where id = p_erklaerung for update;
  if e.id is null then raise exception 'Unbekannte Erklärung'; end if;
  if e.autor = uid then raise exception 'Die eigene Erklärung kannst du nicht bewerten'; end if;
  if e.status <> 'offen' then raise exception 'Diese Erklärung hat schon drei Bewertungen'; end if;
  if exists (select 1 from public.erklaer_bewertungen b where b.erklaerung = e.id and b.bewerter = uid) then
    raise exception 'Du hast schon bewertet';
  end if;
  if not (p_richtig and p_vollstaendig and p_verstaendlich) and char_length(trim(coalesce(p_vorschlag, ''))) < 10 then
    raise exception 'Schreib bei einem Nein kurz, was besser werden kann';
  end if;

  insert into public.runden (user_id, thema, richtig, gesamt, xp) values (uid, 'bewerten', 0, 0, 0) returning id into rid;
  insert into public.erklaer_bewertungen (erklaerung, bewerter, richtig, vollstaendig, verstaendlich, vorschlag, runde)
    values (e.id, uid, p_richtig, p_vollstaendig, p_verstaendlich, nullif(trim(p_vorschlag), ''), rid);

  select count(*) into anzahl from public.erklaer_bewertungen b where b.erklaerung = e.id;
  if anzahl >= 3 then
    select count(*) filter (where b.richtig) >= 2
       and count(*) filter (where b.vollstaendig) >= 2
       and count(*) filter (where b.verstaendlich) >= 2
      into gut
      from public.erklaer_bewertungen b where b.erklaerung = e.id;
    update public.erklaerungen set status = case when gut then 'gut' else 'nicht_gut' end where id = e.id;
    -- 3 XP für jede Bewertung
    update public.runden r set xp = 3 from public.erklaer_bewertungen b where b.erklaerung = e.id and r.id = b.runde;
    update public.profile p set xp = p.xp + 3 from public.erklaer_bewertungen b where b.erklaerung = e.id and p.id = b.bewerter;
    if gut then
      update public.runden r set xp = 30 where r.id = e.runde;
      update public.profile p set xp = p.xp + 30 where p.id = e.autor;
    end if;
  end if;
  return jsonb_build_object('anzahl', anzahl, 'status', (select status from public.erklaerungen where id = e.id));
end;
$$;

revoke execute on function public.erklaerung_schreiben(text, text, text, text, bigint) from public, anon;
revoke execute on function public.erklaerung_bewerten(bigint, boolean, boolean, boolean, text) from public, anon;
grant execute on function public.erklaerung_schreiben(text, text, text, text, bigint) to authenticated;
grant execute on function public.erklaerung_bewerten(bigint, boolean, boolean, boolean, text) to authenticated;

-- Sprachaufnahmen: höchstens 3 MB, lesen alle Angemeldeten, hochladen nur in den eigenen Ordner.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('erklaerungen', 'erklaerungen', false, 3145728, array['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/x-m4a'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "Erklär-Aufnahmen lesen" on storage.objects;
create policy "Erklär-Aufnahmen lesen" on storage.objects
  for select to authenticated using (bucket_id = 'erklaerungen');
drop policy if exists "Erklär-Aufnahmen hochladen" on storage.objects;
create policy "Erklär-Aufnahmen hochladen" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'erklaerungen' and (storage.foldername(name))[1] = (select auth.uid()::text));

-- ---------------------------------------------------------------
-- 4. App-Farbpaletten im Shop
-- ---------------------------------------------------------------
alter table public.shop_artikel drop constraint if exists shop_artikel_art_check;
alter table public.shop_artikel add constraint shop_artikel_art_check
  check (art in ('fraktal', 'palette', 'titel', 'farbe', 'rahmen', 'abzeichen', 'design', 'verbrauch', 'appfarbe'));

insert into public.shop_artikel (id, art, preis) values
  ('appfarbe:minzeis', 'appfarbe', 80),
  ('appfarbe:ozean', 'appfarbe', 80),
  ('appfarbe:kirschbluete', 'appfarbe', 80),
  ('appfarbe:lavendel', 'appfarbe', 80),
  ('appfarbe:kuerbis', 'appfarbe', 80),
  ('appfarbe:tomate', 'appfarbe', 80),
  ('appfarbe:graphit', 'appfarbe', 150)
on conflict (id) do update set art = excluded.art, preis = excluded.preis;

-- Ausrüsten wie in 08-gedankenstriche.sql, jetzt auch mit dem Platz appfarbe.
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
  if p_platz not in ('fraktal', 'titel', 'farbe', 'rahmen', 'abzeichen', 'design', 'appfarbe') then raise exception 'Unbekannter Platz'; end if;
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
revoke execute on function public.ausruesten(text, text) from public, anon;
grant execute on function public.ausruesten(text, text) to authenticated;
