-- Mathe-Vorabi, Teil 14: Fehler "DELETE requires a WHERE clause" im Profil beheben.
-- Einmal komplett im Supabase SQL Editor ausführen. Löscht keine Daten und darf mehrfach laufen.
--
-- Ursache: Zu Wochenbeginn wertet ligen_auswerten (aufgerufen von profil_laden, liga_laden,
-- statistik_laden und der Startseite) die alte Ligawoche aus und leert dabei eine Hilfstabelle.
-- Supabase verbietet über die App DELETE ohne WHERE (Erweiterung pg_safeupdate),
-- deshalb brach der Aufruf ab. Jetzt steht dort "where true".

-- ligen_auswerten wie in 04-boss-liga.sql, schreibt jetzt zusätzlich liga_verlauf.
create or replace function public.ligen_auswerten()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  jetzt date := public.wochen_start();
  w date;
begin
  perform pg_advisory_xact_lock(hashtext('mathe-vorabi-ligen'));
  insert into public.liga_stand (user_id) select p.id from public.profile p on conflict do nothing;

  select max(lw.woche) into w from public.liga_wochen lw;
  if w is null then
    insert into public.liga_wochen (woche) values (jetzt) on conflict do nothing;
    return;
  end if;

  while w < jetzt loop
    create temp table if not exists liga_rang (user_id uuid, liga integer, rang integer, rang_unten integer, n integer, xp bigint) on commit drop;
    delete from pg_temp.liga_rang where true;  -- Supabase (pg_safeupdate) verlangt WHERE
    insert into pg_temp.liga_rang
      select s.user_id, s.liga,
             row_number() over (partition by s.liga order by x.xp desc, p.name),
             row_number() over (partition by s.liga order by x.xp asc, p.name desc),
             count(*) over (partition by s.liga),
             x.xp
      from public.liga_stand s
      join public.wochen_xp(w) x on x.user_id = s.user_id
      join public.profile p on p.id = s.user_id;

    insert into public.liga_verlauf (woche, user_id, liga, platz, xp)
      select w, r.user_id, r.liga, r.rang, r.xp from pg_temp.liga_rang r
      on conflict do nothing;

    update public.liga_stand s set
      liga = case
        when r.liga < 2 and r.rang <= least(3, r.n / 2) and r.xp > 0 then r.liga + 1
        when r.liga > 0 and r.rang_unten <= least(3, r.n / 2) then r.liga - 1
        else r.liga end,
      letzte_bewegung = case
        when r.liga < 2 and r.rang <= least(3, r.n / 2) and r.xp > 0 then 1
        when r.liga > 0 and r.rang_unten <= least(3, r.n / 2) then -1
        else 0 end
    from pg_temp.liga_rang r where r.user_id = s.user_id;
    w := w + 7;
    insert into public.liga_wochen (woche) values (w) on conflict do nothing;
  end loop;
end;
$$;


revoke execute on function public.ligen_auswerten() from public, anon, authenticated;
