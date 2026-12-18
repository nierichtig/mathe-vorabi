-- Mathe-Vorabi, Teil 5: Likes und Kommentare im Feed.
-- Läuft NACH 04-boss-liga.sql. Einmal komplett im Supabase SQL Editor ausführen.
-- Es löscht nichts und darf mehrfach laufen.
--
-- Ein Feed-Beitrag heißt z. B. "s:fk-1" (Slideshow), "a:fk-1:0" (Aufgabe) oder "i:gauss" (interaktive Seite).

-- ---------------------------------------------------------------
-- 1. Likes
-- ---------------------------------------------------------------
create table if not exists public.feed_likes (
  user_id uuid not null default auth.uid() references public.profile (id) on delete cascade,
  beitrag text not null check (beitrag ~ '^(s:[a-z0-9-]{1,40}|a:[a-z0-9-]{1,40}:[0-9]{1,3}|i:[a-z]{1,20})$'),
  erstellt_am timestamptz not null default now(),
  primary key (user_id, beitrag)
);
create index if not exists feed_likes_beitrag on public.feed_likes (beitrag);
alter table public.feed_likes enable row level security;

-- Alle sehen alle Likes (für die Zahlen), jede:r setzt und entfernt nur eigene.
drop policy if exists "Likes lesen" on public.feed_likes;
create policy "Likes lesen" on public.feed_likes for select to authenticated using (true);
drop policy if exists "Eigene Likes setzen" on public.feed_likes;
create policy "Eigene Likes setzen" on public.feed_likes for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "Eigene Likes entfernen" on public.feed_likes;
create policy "Eigene Likes entfernen" on public.feed_likes for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.feed_likes from anon, authenticated;
grant select, delete on public.feed_likes to authenticated;
grant insert (beitrag) on public.feed_likes to authenticated;

-- ---------------------------------------------------------------
-- 2. Kommentare
-- ---------------------------------------------------------------
create table if not exists public.feed_kommentare (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profile (id) on delete cascade,
  beitrag text not null check (beitrag ~ '^(s:[a-z0-9-]{1,40}|a:[a-z0-9-]{1,40}:[0-9]{1,3}|i:[a-z]{1,20})$'),
  text text not null check (char_length(trim(text)) between 1 and 500),
  erstellt_am timestamptz not null default now()
);
create index if not exists feed_kommentare_beitrag on public.feed_kommentare (beitrag, erstellt_am);
alter table public.feed_kommentare enable row level security;

drop policy if exists "Kommentare lesen" on public.feed_kommentare;
create policy "Kommentare lesen" on public.feed_kommentare for select to authenticated using (true);
drop policy if exists "Als ich selbst kommentieren" on public.feed_kommentare;
create policy "Als ich selbst kommentieren" on public.feed_kommentare for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "Eigene Kommentare löschen" on public.feed_kommentare;
create policy "Eigene Kommentare löschen" on public.feed_kommentare for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.feed_kommentare from anon, authenticated;
grant select, delete on public.feed_kommentare to authenticated;
grant insert (beitrag, text) on public.feed_kommentare to authenticated;

-- Schutz vor Spam: höchstens 10 Kommentare pro Minute.
create or replace function public.kommentar_bremse()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.feed_kommentare k
      where k.user_id = new.user_id and k.erstellt_am > now() - interval '1 minute') >= 10 then
    raise exception 'Zu viele Kommentare';
  end if;
  return new;
end;
$$;
revoke execute on function public.kommentar_bremse() from public, anon, authenticated;
drop trigger if exists kommentar_bremse on public.feed_kommentare;
create trigger kommentar_bremse
  before insert on public.feed_kommentare
  for each row execute function public.kommentar_bremse();
