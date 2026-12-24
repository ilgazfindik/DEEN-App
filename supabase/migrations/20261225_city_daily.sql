-- The building of the day: one best score per person and day, shown to the members of the same circle.
create table if not exists public.city_daily(
 user_id uuid not null references auth.users(id) on delete cascade,
 day date not null,
 score smallint not null check(score between 0 and 900),
 primary key(user_id,day));
alter table public.city_daily enable row level security;
revoke all on public.city_daily from anon, authenticated;
create or replace function public.city_daily_score(p_score integer) returns json
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); hid uuid; d date := (now() at time zone 'utc')::date;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 if p_score is null or p_score<0 or p_score>900 then raise exception 'bad_score'; end if;
 select halka_id into hid from league_players where user_id=uid;
 if not found then raise exception 'no_profile'; end if;
 insert into city_daily(user_id,day,score) values(uid,d,p_score)
 on conflict(user_id,day) do update set score=greatest(city_daily.score,excluded.score);
 delete from city_daily where user_id=uid and day<d-7;
 if hid is null then return json_build_object('board',null); end if;
 return json_build_object('board',(select coalesce(json_agg(x order by x.score desc,x.nickname),'[]'::json) from (
  select p.nickname,c.score,p.user_id=uid as me from city_daily c join league_players p on p.user_id=c.user_id
  where c.day=d and p.halka_id=hid and not exists(select 1 from league_hidden h where h.user_id=uid and h.target=p.user_id)) x));
end $function$;
revoke all on function public.city_daily_score(integer) from public, anon, authenticated;
grant execute on function public.city_daily_score(integer) to authenticated;
