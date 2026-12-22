-- League and circle safety, account deletion, anonymous error log.
-- Additive for older app builds: the RPC names they call keep working.

-- 1. Public ids (a learner's account id never leaves the server), hidden people, name reports
alter table public.league_players add column if not exists pid uuid not null default gen_random_uuid();
create unique index if not exists league_players_pid on public.league_players(pid);

create table if not exists public.league_hidden(
 user_id uuid not null references auth.users(id) on delete cascade,
 target uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(user_id,target));
create index if not exists league_hidden_target on public.league_hidden(target);
alter table public.league_hidden enable row level security;
revoke all on public.league_hidden from anon, authenticated;

create table if not exists public.name_reports(
 id bigint generated always as identity primary key,
 created_at timestamptz not null default now(),
 reporter uuid not null references auth.users(id) on delete cascade,
 target uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('nickname','circle')),
 name text not null check(char_length(name)<=24),
 unique(reporter,target,kind,name));
create index if not exists name_reports_target on public.name_reports(target,kind,name);
alter table public.name_reports enable row level security;
revoke all on public.name_reports from anon, authenticated;

-- 2. Name filter: long insults anywhere (also spelled 0ro5pu or o.r.o.s.p.u), short ones only as a whole word, so that
-- Ishaq, Aqsa, Abdallah or Margot pass.
create or replace function public.league_clean_name(n text) returns text
language plpgsql immutable set search_path to 'pg_catalog','public' as $function$
declare s text := btrim(regexp_replace(coalesce(n,''),'\s+',' ','g')); k text; flat text; w text;
begin
 s := btrim(regexp_replace(s,'[^[:alnum:] ._çğıöşüÇĞİÖŞÜâîûäöüßéèêàçÀ-ÿء-ي-]','','g'));
 s := btrim(left(s,20));
 if char_length(regexp_replace(s,'[ ._-]','','g'))<2 then return null; end if;
 k := translate(lower(translate(s,'İIÇĞÖŞÜ','iicgosu')),'çğıöşüâîûäéèêà013457','cgiosuaiuaeeeaoieast');
 flat := regexp_replace(k,'[^[:alnum:]]','','g');
 if flat ~ '(orospu|yarrak|siktir|amcik|gotveren|pezevenk|fuck|bitch|nigger|nigga|cunt|porn|ilnura|peygamber|admin|hitler)' then return null; end if;
 foreach w in array regexp_split_to_array(k,'[^[:alnum:]]+') || flat loop
  if w in ('amk','aq','pic','sik','got','yarra','ibne','shit','allah','rasulullah','resulullah','nazi','sex') then return null; end if;
 end loop;
 return s;
end $function$;

-- 3. Weekly score: the device says which week its points belong to; points of another week are not counted
drop function if exists public.league_submit(integer,text,text);
create function public.league_submit(p_xp integer, p_nickname text, p_companion text, p_week text default null) returns json
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); w text := public.league_week(); nm text; t smallint; g int; cap int; cur int; px int;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 nm := public.league_clean_name(p_nickname);
 -- a name that three people reported cannot be used again by the same person
 if nm is not null and (select count(*) from name_reports where target=uid and kind='nickname' and name=nm)>=3 then nm := null; end if;
 insert into league_players(user_id,nickname,companion) values(uid,coalesce(nm,'Yolcu'),left(coalesce(p_companion,'owl'),20))
  on conflict(user_id) do update set nickname=coalesce(nm,league_players.nickname),companion=left(coalesce(p_companion,league_players.companion),20),updated_at=now();
 select tier into t from league_players where user_id=uid;
 cap := 900 * (extract(isodow from now() at time zone 'UTC')::int);
 px := case when p_week is null or p_week=w then least(greatest(coalesce(p_xp,0),0),cap) else 0 end;
 select xp into cur from league_scores where week=w and user_id=uid;
 if cur is null then
  perform pg_advisory_xact_lock(hashtext(w||':'||t));
  select s.group_no into g from league_scores s where s.week=w and s.tier=t group by s.group_no having count(*)<30 order by s.group_no limit 1;
  if g is null then select coalesce(max(group_no),0)+1 into g from league_scores where week=w and tier=t; end if;
  insert into league_scores(week,user_id,tier,group_no,xp) values(w,uid,t,g,px);
 else
  update league_scores set xp=greatest(cur,px),updated_at=now() where week=w and user_id=uid;
 end if;
 return json_build_object('ok',true,'nickname_ok',nm is not null,'week',w);
end $function$;

-- 4. Boards: each row carries the public id; the name of someone the viewer hid is not sent
create or replace function public.league_board() returns json
language plpgsql stable security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); w text := public.league_week(); me league_scores; res json; last json; p league_players;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 select * into p from league_players where user_id=uid;
 select * into me from league_scores where week=w and user_id=uid;
 select row_to_json(r) into last from (select week,rank,group_size,xp,old_tier,new_tier,seen from league_results where user_id=uid order by week desc limit 1) r;
 if me.user_id is null then
  return json_build_object('week',w,'tier',coalesce(p.tier,0),'nickname',p.nickname,'rows','[]'::json,'last',last);
 end if;
 select json_agg(x order by x.xp desc, x.pid) into res from (
  select lp.pid, case when h.target is null then lp.nickname else '•••' end as nickname, h.target is not null as hidden, lp.companion, s.xp, (s.user_id=uid) as me
  from league_scores s join league_players lp on lp.user_id=s.user_id
  left join league_hidden h on h.user_id=uid and h.target=s.user_id
  where s.week=w and s.tier=me.tier and s.group_no=me.group_no) x;
 return json_build_object('week',w,'tier',me.tier,'nickname',p.nickname,'rows',coalesce(res,'[]'::json),'last',last);
end $function$;

create or replace function public.halka_board() returns json
language plpgsql stable security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); w text := public.league_week(); h halkas; rows json; total int; members int;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 select hk.* into h from halkas hk join league_players lp on lp.halka_id=hk.id where lp.user_id=uid;
 if h.id is null then return json_build_object('halka',null); end if;
 select json_agg(x order by x.xp desc, x.pid), coalesce(sum(x.xp),0), count(*) into rows,total,members from (
  select lp.pid, case when hd.target is null then lp.nickname else '•••' end as nickname, hd.target is not null as hidden, lp.companion, coalesce(s.xp,0) as xp, lp.user_id=uid as me
  from league_players lp left join league_scores s on s.user_id=lp.user_id and s.week=w
  left join league_hidden hd on hd.user_id=uid and hd.target=lp.user_id where lp.halka_id=h.id) x;
 return json_build_object('halka',json_build_object('code',h.code,'name',h.name,'owner',h.owner=uid),'week',w,'rows',rows,'total',total,'goal',greatest(members,1)*300);
end $function$;

-- 5. Hide, report, remove. Only people the caller can see (same league group this week, or same circle).
create or replace function public.league_visible(p_uid uuid, p_target uuid) returns boolean
language sql stable security definer set search_path to 'public' as $function$
 select p_uid<>p_target and (
  exists(select 1 from league_scores a join league_scores b on a.week=b.week and a.tier=b.tier and a.group_no=b.group_no
   where a.week=public.league_week() and a.user_id=p_uid and b.user_id=p_target)
  or exists(select 1 from league_players a join league_players b on a.halka_id=b.halka_id where a.user_id=p_uid and b.user_id=p_target))
$function$;

create or replace function public.league_hide(p_pid uuid, p_on boolean default true) returns void
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); t uuid;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 select user_id into t from league_players where pid=p_pid;
 if t is null then raise exception 'not_found'; end if;
 if not p_on then delete from league_hidden where user_id=uid and target=t; return; end if;
 if not public.league_visible(uid,t) then raise exception 'not_found'; end if;
 insert into league_hidden(user_id,target) values(uid,t) on conflict do nothing;
end $function$;

-- A report also hides the person for the reporter. Three different reporters of the same name replace it with a neutral one.
create or replace function public.league_report(p_pid uuid) returns void
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); p league_players; n int;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 select * into p from league_players where pid=p_pid;
 if p.user_id is null or not public.league_visible(uid,p.user_id) then raise exception 'not_found'; end if;
 if (select count(*) from name_reports where reporter=uid and created_at>now()-interval '1 day')>=20 then raise exception 'too_many'; end if;
 insert into name_reports(reporter,target,kind,name) values(uid,p.user_id,'nickname',p.nickname) on conflict do nothing;
 insert into league_hidden(user_id,target) values(uid,p.user_id) on conflict do nothing;
 select count(*) into n from name_reports where target=p.user_id and kind='nickname' and name=p.nickname;
 if n>=3 then update league_players set nickname='Yolcu' where user_id=p.user_id; end if;
end $function$;

create or replace function public.halka_report() returns void
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); h halkas; n int;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 select hk.* into h from halkas hk join league_players lp on lp.halka_id=hk.id where lp.user_id=uid;
 if h.id is null or h.owner=uid then raise exception 'not_found'; end if;
 insert into name_reports(reporter,target,kind,name) values(uid,h.owner,'circle',h.name) on conflict do nothing;
 select count(*) into n from name_reports where target=h.owner and kind='circle' and name=h.name;
 if n>=3 then update halkas set name='Halka' where id=h.id; end if;
end $function$;

create or replace function public.halka_remove(p_pid uuid) returns void
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid();
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 update league_players lp set halka_id=null from halkas h where lp.pid=p_pid and lp.halka_id=h.id and h.owner=uid and lp.user_id<>uid;
 if not found then raise exception 'not_found'; end if;
end $function$;

-- 6. A circle outlives its founder: it passes to another member, or is removed when nobody is left
create or replace function public.halka_handover(p_uid uuid) returns void
language plpgsql security definer set search_path to 'public' as $function$
declare h record; nx uuid;
begin
 for h in select id from halkas where owner=p_uid loop
  select user_id into nx from league_players where halka_id=h.id and user_id<>p_uid order by updated_at desc limit 1;
  if nx is null then delete from halkas where id=h.id; else update halkas set owner=nx where id=h.id; end if;
 end loop;
end $function$;

update public.league_players lp set halka_id=null where halka_id is not null and not exists(select 1 from public.halkas h where h.id=lp.halka_id);
alter table public.league_players drop constraint if exists league_players_halka_fkey;
alter table public.league_players add constraint league_players_halka_fkey foreign key(halka_id) references public.halkas(id) on delete set null;
create index if not exists league_players_halka on public.league_players(halka_id);

create or replace function public.halka_leave() returns void
language plpgsql security definer set search_path to 'public' as $function$
begin
 update league_players set halka_id=null where user_id=auth.uid();
 perform public.halka_handover(auth.uid());
end $function$;

create or replace function public.halka_create(p_name text) returns json
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); nm text := public.league_clean_name(p_name); c text; hid uuid;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 if nm is null then raise exception 'bad_name'; end if;
 if not exists(select 1 from league_players where user_id=uid) then raise exception 'no_profile'; end if;
 perform public.halka_leave();
 loop c := translate(upper(substr(md5(gen_random_uuid()::text),1,6)),'01','XY'); exit when not exists(select 1 from halkas where code=c); end loop;
 insert into halkas(code,name,owner) values(c,nm,uid) returning id into hid;
 update league_players set halka_id=hid where user_id=uid;
 return json_build_object('code',c,'name',nm);
end $function$;

create or replace function public.halka_join(p_code text) returns json
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); h halkas; n int;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 if not exists(select 1 from league_players where user_id=uid) then raise exception 'no_profile'; end if;
 select * into h from halkas where code=upper(btrim(p_code)) for update;
 if h.id is null then raise exception 'not_found'; end if;
 if exists(select 1 from league_players where user_id=uid and halka_id=h.id) then return json_build_object('code',h.code,'name',h.name); end if;
 select count(*) into n from league_players where halka_id=h.id;
 if n>=20 then raise exception 'full'; end if;
 update league_players set halka_id=h.id where user_id=uid;
 perform public.halka_handover(uid);
 return json_build_object('code',h.code,'name',h.name);
end $function$;

create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path to '' as $function$
declare uid uuid := (select auth.uid());
begin
 if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
 perform public.halka_handover(uid);
 delete from auth.users where id = uid;
end $function$;

-- 7. Rows that only mention an account lose that mention when the account is deleted
update public.premium_interest x set user_id=null where user_id is not null and not exists(select 1 from auth.users u where u.id=x.user_id);
update public.question_reports x set user_id=null where user_id is not null and not exists(select 1 from auth.users u where u.id=x.user_id);
alter table public.premium_interest drop constraint if exists premium_interest_user_fkey;
alter table public.premium_interest add constraint premium_interest_user_fkey foreign key(user_id) references auth.users(id) on delete set null;
alter table public.question_reports drop constraint if exists question_reports_user_fkey;
alter table public.question_reports add constraint question_reports_user_fkey foreign key(user_id) references auth.users(id) on delete set null;

-- 8. Anonymous error log: message, build, language, platform. No account, device or IP is stored.
create table if not exists public.app_errors(
 id bigint generated always as identity primary key,
 created_at timestamptz not null default now(),
 message text not null check(char_length(message) between 1 and 300),
 place text check(char_length(place)<=200),
 app_build text check(char_length(app_build)<=40),
 lang text check(char_length(lang)<=8),
 platform text check(char_length(platform)<=40));
create index if not exists app_errors_at on public.app_errors(created_at);
alter table public.app_errors enable row level security;
revoke all on public.app_errors from anon, authenticated;
grant insert (message,place,app_build,lang,platform) on public.app_errors to anon, authenticated;
drop policy if exists "anyone can log an app error" on public.app_errors;
create policy "anyone can log an app error" on public.app_errors for insert to anon, authenticated with check (true);
-- At most 2000 rows a day, kept for 90 days
create or replace function public.app_errors_limit() returns trigger
language plpgsql security definer set search_path to 'public' as $function$
begin
 if (select count(*) from app_errors where created_at>now()-interval '1 day')>=2000 then return null; end if;
 delete from app_errors where created_at<now()-interval '90 days';
 return new;
end $function$;
drop trigger if exists app_errors_limit_trg on public.app_errors;
create trigger app_errors_limit_trg before insert on public.app_errors for each row execute function public.app_errors_limit();

-- 9. Who may call what
revoke all on function public.league_submit(integer,text,text,text), public.league_hide(uuid,boolean), public.league_report(uuid),
 public.halka_report(), public.halka_remove(uuid), public.league_visible(uuid,uuid), public.halka_handover(uuid), public.app_errors_limit() from public, anon, authenticated;
grant execute on function public.league_submit(integer,text,text,text), public.league_hide(uuid,boolean), public.league_report(uuid),
 public.halka_report(), public.halka_remove(uuid) to authenticated;
