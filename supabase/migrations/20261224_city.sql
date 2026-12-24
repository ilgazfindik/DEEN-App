-- The Ilnura city online: a member of a circle may look at another member's city, and the circle builds one mosque together.
-- Only new tables and functions; everything goes through the functions below, the tables themselves are closed.
create table if not exists public.city_state(
 user_id uuid primary key references auth.users(id) on delete cascade,
 b text[] not null default '{}' check(cardinality(b)<=60),
 k smallint not null default 0 check(k between 0 and 16),
 updated_at timestamptz not null default now());
create table if not exists public.halka_mosque(
 halka_id uuid primary key references public.halkas(id) on delete cascade,
 total integer not null default 0 check(total>=0),
 updated_at timestamptz not null default now());
create table if not exists public.halka_gifts(
 user_id uuid not null references auth.users(id) on delete cascade,
 day date not null,
 n smallint not null check(n between 0 and 50),
 primary key(user_id,day));
alter table public.city_state enable row level security;
alter table public.halka_mosque enable row level security;
alter table public.halka_gifts enable row level security;
revoke all on public.city_state, public.halka_mosque, public.halka_gifts from anon, authenticated;

-- What the caller has built: short ids only, never text to be shown.
create or replace function public.city_publish(p_b text[], p_k integer) returns void
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); clean text[];
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 if not exists(select 1 from league_players where user_id=uid) then raise exception 'no_profile'; end if;
 select coalesce(array_agg(distinct x),'{}') into clean from unnest(coalesce(p_b,'{}')) x where x ~ '^[a-z0-9]{2,12}$';
 if cardinality(clean)>60 then raise exception 'too_many'; end if;
 insert into city_state(user_id,b,k,updated_at) values(uid,clean,greatest(0,least(16,coalesce(p_k,0))),now())
 on conflict(user_id) do update set b=excluded.b,k=excluded.k,updated_at=now();
end $function$;

-- Only members of the same circle can look; a person the caller has hidden is not shown.
create or replace function public.city_visit(p_pid uuid) returns json
language plpgsql stable security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); p league_players; c city_state;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 select o.* into p from league_players o join league_players me on me.user_id=uid and me.halka_id=o.halka_id where o.pid=p_pid and o.user_id<>uid;
 if p.user_id is null or exists(select 1 from league_hidden where user_id=uid and target=p.user_id) then raise exception 'not_found'; end if;
 select * into c from city_state where user_id=p.user_id;
 return json_build_object('nickname',p.nickname,'companion',p.companion,'b',coalesce(c.b,'{}'::text[]),'k',coalesce(c.k,0));
end $function$;

create or replace function public.halka_mosque_board() returns json
language plpgsql stable security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); hid uuid; nm text; t integer; mine integer;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 select h.id,h.name into hid,nm from halkas h join league_players lp on lp.halka_id=h.id where lp.user_id=uid;
 if hid is null then return json_build_object('halka',null); end if;
 select total into t from halka_mosque where halka_id=hid;
 select n into mine from halka_gifts where user_id=uid and day=(now() at time zone 'utc')::date;
 return json_build_object('halka',nm,'total',coalesce(t,0),'left',50-coalesce(mine,0),'members',(select count(*) from league_players where halka_id=hid));
end $function$;

-- A gift to the circle's mosque: at most 50 Sparkles a day for each person, whatever circle they are in.
create or replace function public.halka_give(p_n integer) returns json
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); hid uuid; d date := (now() at time zone 'utc')::date; had integer;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 if p_n is null or p_n not in (10,25,50) then raise exception 'bad_amount'; end if;
 select halka_id into hid from league_players where user_id=uid;
 if hid is null then raise exception 'no_halka'; end if;
 insert into halka_gifts(user_id,day,n) values(uid,d,0) on conflict do nothing;
 select n into had from halka_gifts where user_id=uid and day=d for update;
 if had+p_n>50 then raise exception 'enough_today'; end if;
 update halka_gifts set n=n+p_n where user_id=uid and day=d;
 insert into halka_mosque(halka_id,total) values(hid,p_n) on conflict(halka_id) do update set total=halka_mosque.total+excluded.total,updated_at=now();
 return public.halka_mosque_board();
end $function$;

revoke all on function public.city_publish(text[],integer) from public, anon, authenticated;
revoke all on function public.city_visit(uuid) from public, anon, authenticated;
revoke all on function public.halka_mosque_board() from public, anon, authenticated;
revoke all on function public.halka_give(integer) from public, anon, authenticated;
grant execute on function public.city_publish(text[],integer) to authenticated;
grant execute on function public.city_visit(uuid) to authenticated;
grant execute on function public.halka_mosque_board() to authenticated;
grant execute on function public.halka_give(integer) to authenticated;
