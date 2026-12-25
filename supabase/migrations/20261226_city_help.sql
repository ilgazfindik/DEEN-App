-- Helping in a friend's city: once a day for each friend, only inside the same circle. The owner sees who has helped.
create table if not exists public.city_helps(
 owner_id uuid not null references auth.users(id) on delete cascade,
 helper_id uuid not null references auth.users(id) on delete cascade,
 day date not null,
 seen boolean not null default false,
 primary key(owner_id,helper_id,day),
 check(owner_id<>helper_id));
create index if not exists city_helps_helper on public.city_helps(helper_id,day);
alter table public.city_helps enable row level security;
revoke all on public.city_helps from anon, authenticated;
create or replace function public.city_help(p_pid uuid) returns json
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); o uuid; d date := (now() at time zone 'utc')::date; n integer;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 -- one after the other for each helper, so that the limit of the day holds
 perform 1 from league_players where user_id=uid for update;
 select p.user_id into o from league_players p join league_players me on me.user_id=uid and me.halka_id=p.halka_id where p.pid=p_pid and p.user_id<>uid;
 if o is null or exists(select 1 from league_hidden h where (h.user_id=uid and h.target=o) or (h.user_id=o and h.target=uid)) then raise exception 'not_found'; end if;
 select count(*) into n from city_helps where helper_id=uid and day=d;
 if n>=5 then return json_build_object('ok',false,'why','enough'); end if;
 insert into city_helps(owner_id,helper_id,day) values(o,uid,d) on conflict do nothing;
 if not found then return json_build_object('ok',false,'why','today'); end if;
 delete from city_helps where helper_id=uid and day<d-14;
 return json_build_object('ok',true);
end $function$;
create or replace function public.city_helped() returns json
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); r json;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 with x as (update city_helps set seen=true where owner_id=uid and not seen returning helper_id)
 select coalesce(json_agg(distinct p.nickname),'[]'::json) into r from x join league_players p on p.user_id=x.helper_id
  where not exists(select 1 from league_hidden h where h.user_id=uid and h.target=x.helper_id);
 return json_build_object('names',r);
end $function$;
revoke all on function public.city_help(uuid) from public, anon, authenticated;
revoke all on function public.city_helped() from public, anon, authenticated;
grant execute on function public.city_help(uuid) to authenticated;
grant execute on function public.city_helped() to authenticated;
