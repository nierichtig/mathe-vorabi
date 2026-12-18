-- Mathe-Vorabi, Teil 6: Memes im Feed liken und kommentieren.
-- Läuft NACH 05-feed-sozial.sql. Einmal komplett im Supabase SQL Editor ausführen.
-- Es löscht nichts und darf mehrfach laufen.
--
-- Neu: Beiträge "m:<meme-id>" (z. B. "m:drake-titanic") sind als Like und Kommentar erlaubt.

alter table public.feed_likes drop constraint if exists feed_likes_beitrag_check;
alter table public.feed_likes add constraint feed_likes_beitrag_check
  check (beitrag ~ '^(s:[a-z0-9-]{1,40}|a:[a-z0-9-]{1,40}:[0-9]{1,3}|i:[a-z]{1,20}|m:[a-z0-9-]{1,40})$');

alter table public.feed_kommentare drop constraint if exists feed_kommentare_beitrag_check;
alter table public.feed_kommentare add constraint feed_kommentare_beitrag_check
  check (beitrag ~ '^(s:[a-z0-9-]{1,40}|a:[a-z0-9-]{1,40}:[0-9]{1,3}|i:[a-z]{1,20}|m:[a-z0-9-]{1,40})$');
