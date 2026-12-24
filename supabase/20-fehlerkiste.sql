-- Mathe-Vorabi, Teil 20: Fehlerkiste.
-- Im SQL-Editor von Supabase einmal komplett ausführen (nach schema.sql). Es löscht nichts und darf mehrfach laufen.
--
-- Falsch gelöste Lernpfad-Aufgaben (Lernpfad, Feed, Duell) landen in der Kiste und kommen nach 1, 3 und 7 Tagen wieder:
--   falsch                -> Fach 0, morgen fällig
--   richtig, wenn fällig  -> Fach 1 (in 3 Tagen), dann Fach 2 (in 7 Tagen), dann geschafft
--   richtig, nicht fällig -> bleibt, wie es ist
-- Tage zählen nach deutscher Zeit. Den Stand setzt nur fehlerkiste_buchen.
-- XP: 5 pro fälliger Aufgabe, die in einer Fehlerkisten-Runde richtig ist, für höchstens 20 Aufgaben am Tag.
-- Die Runde landet auch in public.runden (Thema "fehlerkiste"): zählt für Streak, Boss und Funde.

create table if not exists public.fehlerkiste (
  user_id uuid not null references auth.users (id) on delete cascade,
  aufgabe text not null check (aufgabe ~ '^[a-z0-9-]{1,64}:[0-9]{1,3}$'),
  fach integer not null default 0 check (fach between 0 and 2),
  faellig date not null,
  fehler integer not null default 1,
  geschafft_am timestamptz,
  zuletzt_am timestamptz not null default now(),
  primary key (user_id, aufgabe)
);

alter table public.fehlerkiste enable row level security;
revoke all on public.fehlerkiste from anon, authenticated;
grant select on public.fehlerkiste to authenticated;

drop policy if exists "eigene Fehlerkiste lesen" on public.fehlerkiste;
create policy "eigene Fehlerkiste lesen" on public.fehlerkiste
  for select to authenticated using (user_id = (select auth.uid()));

-- p_eintraege: [{ "aufgabe": "abl-1:3", "richtig": false, "kiste": false }, ...] in der Reihenfolge der Antworten.
-- kiste = in einer Fehlerkisten-Runde beantwortet. Unbrauchbare Einträge werden übersprungen.
create or replace function public.fehlerkiste_buchen(p_eintraege jsonb)
returns table (xp integer, gutschrift integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  heute date := (now() at time zone 'Europe/Berlin')::date;
  e jsonb;
  z public.fehlerkiste;
  a text;
  ok boolean;
  richtige integer := 0;
  gesamt_n integer := 0;
  schon integer;
  gut integer := 0;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  if jsonb_typeof(p_eintraege) is distinct from 'array' then raise exception 'Erwartet eine Liste'; end if;
  if jsonb_array_length(p_eintraege) > 50 then raise exception 'Zu viele Antworten auf einmal'; end if;
  -- Zwei Geräte gleichzeitig: nacheinander buchen, damit nichts doppelt zählt.
  perform 1 from public.profile p where p.id = uid for update;

  for e in select t.value from jsonb_array_elements(p_eintraege) with ordinality t(value, nr) order by t.nr loop
    a := e ->> 'aufgabe';
    ok := (e -> 'richtig') = 'true'::jsonb;
    if a is null or a !~ '^[a-z0-9-]{1,64}:[0-9]{1,3}$' or ok is null then continue; end if;

    select * into z from public.fehlerkiste f where f.user_id = uid and f.aufgabe = a;
    if (e -> 'kiste') = 'true'::jsonb and z.aufgabe is not null and z.geschafft_am is null and z.faellig <= heute then
      gesamt_n := gesamt_n + 1;
      if ok then richtige := richtige + 1; end if;
    end if;

    if not ok then
      -- Höchstens 1000 verschiedene Aufgaben pro Person (der Lernpfad hat rund 600).
      if z.aufgabe is null and (select count(*) from public.fehlerkiste f where f.user_id = uid) >= 1000 then continue; end if;
      insert into public.fehlerkiste as f (user_id, aufgabe, fach, faellig)
      values (uid, a, 0, heute + 1)
      on conflict (user_id, aufgabe) do update
        set fach = 0, faellig = excluded.faellig, fehler = f.fehler + 1, geschafft_am = null, zuletzt_am = now();
    elsif z.aufgabe is not null and z.geschafft_am is null and z.faellig <= heute then
      update public.fehlerkiste f set
        fach = least(z.fach + 1, 2),
        faellig = heute + case z.fach when 0 then 3 else 7 end,
        geschafft_am = case when z.fach >= 2 then now() end,
        zuletzt_am = now()
      where f.user_id = uid and f.aufgabe = a;
    end if;
  end loop;

  if richtige > 0 then
    select coalesce(sum(r.richtig), 0) into schon from public.runden r
      where r.user_id = uid and r.thema = 'fehlerkiste'
        and r.gespielt_am >= (heute::timestamp at time zone 'Europe/Berlin');
    gut := 5 * greatest(0, least(richtige, 20 - schon));
    insert into public.runden (user_id, thema, richtig, gesamt, xp) values (uid, 'fehlerkiste', richtige, gesamt_n, gut);
    update public.profile p set xp = p.xp + gut where p.id = uid;
  end if;

  return query select p.xp, gut from public.profile p where p.id = uid;
end;
$$;

revoke all on function public.fehlerkiste_buchen(jsonb) from public, anon;
grant execute on function public.fehlerkiste_buchen(jsonb) to authenticated;
