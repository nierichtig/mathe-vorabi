-- Mathe-Vorabi: XP pro Lernpfad-Lektion höchstens einmal in 7 Tagen.
-- Nach lernpfad.sql einmal im Supabase SQL Editor ausführen. Mehrfach ausführen schadet nicht.
-- Wiederholen bleibt möglich: Die Lektion zählt weiter als Versuch und für den Streak, nur ohne XP.

alter table public.lektionen_stand add column if not exists xp_am timestamptz;

-- Bisherige Einträge gelten ab ihrem letzten Abschluss als "XP bekommen".
update public.lektionen_stand set xp_am = fertig_am where xp_am is null;

create or replace function public.lektion_abschliessen(p_lektion text, p_thema text, p_richtig integer, p_gesamt integer, p_xp integer)
returns table (xp integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  letzte timestamptz;
  basis text;
  gutschrift integer;
begin
  if uid is null then
    raise exception 'Nicht angemeldet';
  end if;
  if p_lektion !~ '^[a-z0-9-]{1,64}$' then
    raise exception 'Unbekannte Lektion';
  end if;
  if p_thema not in ('efunktion', 'kurvendiskussion', 'geometrie', 'stochastik') then
    raise exception 'Unbekanntes Thema';
  end if;
  if p_gesamt not between 0 and 12
     or p_richtig not between 0 and p_gesamt
     or p_xp not between p_richtig * 10 and p_richtig * 15 then
    raise exception 'Ungültige Runde';
  end if;
  select max(r.gespielt_am) into letzte from public.runden r where r.user_id = uid;
  if letzte is not null and letzte > now() - interval '10 seconds' then
    raise exception 'Zu schnell hintereinander';
  end if;

  -- Ein nicht bestandener Test heißt "<lektion>-versuch" und teilt sich die Sperre mit der Lektion.
  basis := regexp_replace(p_lektion, '-versuch$', '');
  if exists (
    select 1 from public.lektionen_stand l
    where l.user_id = uid
      and l.lektion in (basis, basis || '-versuch')
      and l.xp_am > now() - interval '7 days'
  ) then
    gutschrift := 0;
  else
    gutschrift := p_xp;
  end if;

  insert into public.runden (user_id, thema, richtig, gesamt, xp)
  values (uid, p_thema, p_richtig, p_gesamt, gutschrift);

  if p_gesamt > 0 then
    insert into public.themen_stand as t (user_id, thema, runden, richtig, gesamt, beste)
    values (uid, p_thema, 1, p_richtig, p_gesamt, p_richtig)
    on conflict (user_id, thema) do update
      set runden = t.runden + 1,
          richtig = t.richtig + excluded.richtig,
          gesamt = t.gesamt + excluded.gesamt,
          beste = greatest(coalesce(t.beste, 0), excluded.beste);
  end if;

  insert into public.lektionen_stand as l (user_id, lektion, versuche, beste, gesamt, xp_am)
  values (uid, p_lektion, 1, p_richtig, p_gesamt, case when gutschrift > 0 then now() end)
  on conflict (user_id, lektion) do update
    set versuche = l.versuche + 1,
        beste = greatest(l.beste, excluded.beste),
        gesamt = excluded.gesamt,
        fertig_am = now(),
        xp_am = coalesce(excluded.xp_am, l.xp_am);

  return query
    update public.profile p set xp = p.xp + gutschrift where p.id = uid returning p.xp;
end;
$$;

revoke execute on function public.lektion_abschliessen(text, text, integer, integer, integer) from public, anon;
grant execute on function public.lektion_abschliessen(text, text, integer, integer, integer) to authenticated;
