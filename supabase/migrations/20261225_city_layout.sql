-- A friend who visits a city also sees where its owner has put the buildings and the decorations.
alter table public.city_state add column if not exists l jsonb;
create or replace function public.city_publish(p_b text[], p_k integer, p_l jsonb) returns void
language plpgsql security definer set search_path to 'public' as $function$
begin
 perform public.city_publish(p_b,p_k);
 -- the arrangement: only short lower-case names, numbers and brackets, never text that could be shown
 if p_l is not null and (jsonb_typeof(p_l)<>'object' or length(p_l::text)>9000 or p_l::text !~ '^[a-z0-9_ {}":,.\[\]-]*$') then raise exception 'bad_layout'; end if;
 update city_state set l=p_l where user_id=auth.uid();
end $function$;
create or replace function public.city_visit(p_pid uuid) returns json
language plpgsql stable security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); p league_players; c city_state;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 select o.* into p from league_players o join league_players me on me.user_id=uid and me.halka_id=o.halka_id where o.pid=p_pid and o.user_id<>uid;
 if p.user_id is null or exists(select 1 from league_hidden where user_id=uid and target=p.user_id) then raise exception 'not_found'; end if;
 select * into c from city_state where user_id=p.user_id;
 return json_build_object('nickname',p.nickname,'companion',p.companion,'b',coalesce(c.b,'{}'::text[]),'k',coalesce(c.k,0),'l',c.l);
end $function$;
revoke all on function public.city_publish(text[],integer,jsonb) from public, anon, authenticated;
grant execute on function public.city_publish(text[],integer,jsonb) to authenticated;
