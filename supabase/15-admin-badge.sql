-- Mathe-Vorabi, Teil 15: Chromfarbenes Admin-Badge.
-- Im SQL-Editor von Supabase ausführen (nach 08-gedankenstriche.sql und 09-erfolge.sql).
-- Das Abzeichen "abzeichen:admin" steht nicht im Shop und lässt sich nicht kaufen.
-- Vergeben wird es nur hier: an das Profil mit dem Namen in v_name, und es kommt gleich in den ersten Badge-Platz.

insert into public.shop_artikel (id, art, preis) values ('abzeichen:admin', 'abzeichen', 1000000)
  on conflict (id) do nothing;

-- Sperre: Wer angemeldet ist (auth.uid() gesetzt, also über die App und kaufen()), bekommt das Admin-Badge nie.
-- Der SQL-Editor läuft ohne auth.uid() und darf es eintragen.
create or replace function public.admin_badge_sperre()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.artikel = 'abzeichen:admin' and auth.uid() is not null then
    raise exception 'Dieses Abzeichen gibt es nicht im Shop';
  end if;
  return new;
end;
$$;
drop trigger if exists admin_badge_sperre on public.besitz;
create trigger admin_badge_sperre before insert or update on public.besitz
  for each row execute function public.admin_badge_sperre();

-- Vergeben
do $$
declare
  v_name text := 'nierichtig';
  v_id uuid;
  v_anzahl integer;
  v_badges jsonb;
begin
  select count(*) into v_anzahl from public.profile where lower(trim(name)) = lower(v_name);
  if v_anzahl = 0 then raise exception 'Kein Profil mit dem Namen %', v_name; end if;
  if v_anzahl > 1 then raise exception 'Mehrere Profile heißen %', v_name; end if;
  select id into v_id from public.profile where lower(trim(name)) = lower(v_name);

  insert into public.besitz (user_id, artikel) values (v_id, 'abzeichen:admin')
    on conflict (user_id, artikel) do nothing;

  -- Admin-Badge vorn, die bisherigen dahinter (höchstens drei Plätze).
  select jsonb_build_array('abzeichen:admin') || coalesce((
    select jsonb_agg(x order by n) from (
      select x, n from jsonb_array_elements_text(coalesce(p.ausgeruestet -> 'badges', '[]'::jsonb)) with ordinality t(x, n)
      where x <> 'abzeichen:admin' order by n limit 2
    ) alt
  ), '[]'::jsonb)
  into v_badges
  from public.profile p where p.id = v_id;

  update public.profile
    set ausgeruestet = (ausgeruestet - 'abzeichen') || jsonb_build_object('badges', v_badges)
    where id = v_id;
end;
$$;
