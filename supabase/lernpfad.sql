-- Mathe-Vorabi: Lernpfad (Lektionen aus dem Merkteil 11).
-- Nach schema.sql einmal im Supabase SQL Editor ausführen. Mehrfach ausführen schadet nicht.

-- Welche Lektion jemand abgeschlossen hat.
create table if not exists public.lektionen_stand (
  user_id uuid not null references auth.users (id) on delete cascade,
  lektion text not null check (lektion ~ '^[a-z0-9-]{1,64}$'),
  versuche integer not null default 0,
  beste integer not null default 0,
  gesamt integer not null default 0,
  fertig_am timestamptz not null default now(),
  primary key (user_id, lektion)
);
alter table public.lektionen_stand enable row level security;

drop policy if exists "Eigenen Lektionsstand lesen" on public.lektionen_stand;
create policy "Eigenen Lektionsstand lesen" on public.lektionen_stand
  for select to authenticated using (user_id = (select auth.uid()));

revoke all on public.lektionen_stand from anon, authenticated;
grant select on public.lektionen_stand to authenticated;

-- Lektion abschließen: trägt die Lektion ein, zählt eine Runde (für den Streak)
-- und schreibt XP gut. Eine Lektion hat 0 bis 12 Aufgaben (Erklärlektionen auch 0).
create or replace function public.lektion_abschliessen(p_lektion text, p_thema text, p_richtig integer, p_gesamt integer, p_xp integer)
returns table (xp integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  letzte timestamptz;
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

  insert into public.runden (user_id, thema, richtig, gesamt, xp)
  values (uid, p_thema, p_richtig, p_gesamt, p_xp);

  if p_gesamt > 0 then
    insert into public.themen_stand as t (user_id, thema, runden, richtig, gesamt, beste)
    values (uid, p_thema, 1, p_richtig, p_gesamt, p_richtig)
    on conflict (user_id, thema) do update
      set runden = t.runden + 1,
          richtig = t.richtig + excluded.richtig,
          gesamt = t.gesamt + excluded.gesamt,
          beste = greatest(coalesce(t.beste, 0), excluded.beste);
  end if;

  insert into public.lektionen_stand as l (user_id, lektion, versuche, beste, gesamt)
  values (uid, p_lektion, 1, p_richtig, p_gesamt)
  on conflict (user_id, lektion) do update
    set versuche = l.versuche + 1,
        beste = greatest(l.beste, excluded.beste),
        gesamt = excluded.gesamt,
        fertig_am = now();

  return query
    update public.profile p set xp = p.xp + p_xp where p.id = uid returning p.xp;
end;
$$;

revoke execute on function public.lektion_abschliessen(text, text, integer, integer, integer) from public, anon;
grant execute on function public.lektion_abschliessen(text, text, integer, integer, integer) to authenticated;
