-- Mathe-Vorabi, Teil 16: Abi-Fitness.
-- Im SQL-Editor von Supabase einmal komplett ausführen (nach schema.sql). Es löscht nichts und darf mehrfach laufen.
--
-- Neu:
--   aufgaben_protokoll  eine Zeile pro beantworteter Aufgabe: Einheit, Format, Quelle, richtig oder falsch, Zeitpunkt.
--                       Daraus rechnet die App (js/fitness.js) für jedes Themengebiet aus, wie fit man ist.
--   aufgaben_buchen     schreibt bis zu 50 Antworten auf einmal. Zeitpunkt und Person setzt der Server.
--
-- Andere Teile der App (Speedrun, IQB-Tests, ...) buchen über dasselbe RPC, mit eigener quelle.

create table if not exists public.aufgaben_protokoll (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  einheit text not null check (char_length(einheit) between 1 and 64),
  format text not null check (char_length(format) between 1 and 24),
  quelle text not null check (char_length(quelle) between 1 and 24),
  richtig boolean not null,
  am timestamptz not null default now()
);
create index if not exists aufgaben_protokoll_user_am on public.aufgaben_protokoll (user_id, am desc);

alter table public.aufgaben_protokoll enable row level security;
revoke all on public.aufgaben_protokoll from anon, authenticated;
grant select on public.aufgaben_protokoll to authenticated;

drop policy if exists "eigene Antworten lesen" on public.aufgaben_protokoll;
create policy "eigene Antworten lesen" on public.aufgaben_protokoll
  for select to authenticated using (user_id = auth.uid());

-- p_eintraege: [{ "einheit": "ableitung", "format": "zahl", "quelle": "uebung", "richtig": true }, ...]
create or replace function public.aufgaben_buchen(p_eintraege jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  n integer;
  zuletzt integer;
begin
  if uid is null then raise exception 'Nicht angemeldet'; end if;
  if jsonb_typeof(p_eintraege) <> 'array' then raise exception 'Erwartet eine Liste'; end if;
  if jsonb_array_length(p_eintraege) > 50 then raise exception 'Zu viele Antworten auf einmal'; end if;

  -- Bremse gegen Spam: höchstens 600 Antworten in 10 Minuten.
  select count(*) into zuletzt from public.aufgaben_protokoll p
    where p.user_id = uid and p.am > now() - interval '10 minutes';
  if zuletzt + jsonb_array_length(p_eintraege) > 600 then raise exception 'Zu schnell'; end if;

  insert into public.aufgaben_protokoll (user_id, einheit, format, quelle, richtig)
    select uid, left(e->>'einheit', 64), left(coalesce(e->>'format', 'mc'), 24), left(coalesce(e->>'quelle', 'uebung'), 24),
           coalesce((e->>'richtig')::boolean, false)
    from jsonb_array_elements(p_eintraege) e
    where coalesce(e->>'einheit', '') <> '';
  get diagnostics n = row_count;
  return n;
end;
$$;

revoke all on function public.aufgaben_buchen(jsonb) from public, anon;
grant execute on function public.aufgaben_buchen(jsonb) to authenticated;
