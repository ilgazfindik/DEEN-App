-- Ilnura database as it was before supabase/migrations (read from the live project on 22 December 2026).
-- Rebuild: run this file, then the files in migrations/ in order. No data and no secrets are kept here.

create table public.halkas(
 id uuid default gen_random_uuid() not null,
 code text not null,
 name text not null,
 owner uuid not null,
 created_at timestamp with time zone default now() not null);
alter table public.halkas enable row level security;
create table public.league_players(
 user_id uuid not null,
 nickname text not null,
 companion text default 'owl'::text not null,
 tier smallint default 0 not null,
 halka_id uuid,
 updated_at timestamp with time zone default now() not null);
alter table public.league_players enable row level security;
create table public.league_results(
 week text not null,
 user_id uuid not null,
 rank integer not null,
 group_size integer not null,
 xp integer not null,
 old_tier smallint not null,
 new_tier smallint not null,
 seen boolean default false not null);
alter table public.league_results enable row level security;
create table public.league_scores(
 week text not null,
 user_id uuid not null,
 tier smallint not null,
 group_no integer not null,
 xp integer default 0 not null,
 updated_at timestamp with time zone default now() not null);
alter table public.league_scores enable row level security;
create table public.premium_interest(
 id bigint generated always as identity not null,
 created_at timestamp with time zone default now() not null,
 lang text,
 app_build text,
 user_id uuid default auth.uid());
alter table public.premium_interest enable row level security;
create table public.progress(
 user_id uuid not null,
 data jsonb default '{}'::jsonb not null,
 revision bigint default 1 not null,
 device_id text,
 created_at timestamp with time zone default now() not null,
 updated_at timestamp with time zone default now() not null);
alter table public.progress enable row level security;
create table public.push_config(
 id integer not null,
 vapid_public text,
 vapid_private text,
 cron_secret text not null);
alter table public.push_config enable row level security;
create table public.push_subscriptions(
 id uuid default gen_random_uuid() not null,
 user_id uuid not null,
 endpoint text not null,
 p256dh text not null,
 auth text not null,
 tz text default 'UTC'::text not null,
 hour smallint default 19 not null,
 lang text default 'tr'::text not null,
 last_sent_on date,
 created_at timestamp with time zone default now() not null,
 updated_at timestamp with time zone default now() not null);
alter table public.push_subscriptions enable row level security;
create table public.question_reports(
 id bigint generated always as identity not null,
 created_at timestamp with time zone default now() not null,
 question_id text not null,
 reason text not null,
 note text,
 question_text text,
 lang text,
 app_build text,
 user_id uuid default auth.uid());
alter table public.question_reports enable row level security;
create table public.retired_questions(
 question_id text not null,
 created_at timestamp with time zone default now() not null,
 note text);
alter table public.retired_questions enable row level security;

alter table public.halkas add constraint halkas_pkey PRIMARY KEY (id);
alter table public.league_players add constraint league_players_pkey PRIMARY KEY (user_id);
alter table public.league_results add constraint league_results_pkey PRIMARY KEY (week, user_id);
alter table public.league_scores add constraint league_scores_pkey PRIMARY KEY (week, user_id);
alter table public.premium_interest add constraint premium_interest_pkey PRIMARY KEY (id);
alter table public.progress add constraint progress_pkey PRIMARY KEY (user_id);
alter table public.push_config add constraint push_config_pkey PRIMARY KEY (id);
alter table public.push_subscriptions add constraint push_subscriptions_pkey PRIMARY KEY (id);
alter table public.question_reports add constraint question_reports_pkey PRIMARY KEY (id);
alter table public.retired_questions add constraint retired_questions_pkey PRIMARY KEY (question_id);
alter table public.halkas add constraint halkas_code_key UNIQUE (code);
alter table public.push_subscriptions add constraint push_subscriptions_user_id_endpoint_key UNIQUE (user_id, endpoint);
alter table public.halkas add constraint halkas_name_check CHECK (((char_length(name) >= 2) AND (char_length(name) <= 24)));
alter table public.league_players add constraint league_players_companion_check CHECK ((char_length(companion) <= 20));
alter table public.league_players add constraint league_players_nickname_check CHECK (((char_length(nickname) >= 2) AND (char_length(nickname) <= 20)));
alter table public.league_players add constraint league_players_tier_check CHECK (((tier >= 0) AND (tier <= 4)));
alter table public.league_scores add constraint league_scores_xp_check CHECK (((xp >= 0) AND (xp <= 20000)));
alter table public.premium_interest add constraint premium_interest_app_build_check CHECK (((app_build IS NULL) OR (char_length(app_build) <= 40)));
alter table public.premium_interest add constraint premium_interest_lang_check CHECK (((lang IS NULL) OR (char_length(lang) <= 8)));
alter table public.progress add constraint progress_data_check CHECK ((jsonb_typeof(data) = 'object'::text));
alter table public.progress add constraint progress_data_check1 CHECK ((pg_column_size(data) < 3145728));
alter table public.progress add constraint progress_device_id_check CHECK (((device_id IS NULL) OR (char_length(device_id) <= 64)));
alter table public.push_config add constraint push_config_id_check CHECK ((id = 1));
alter table public.push_subscriptions add constraint push_endpoint_host_chk CHECK ((endpoint ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)?push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)/'::text));
alter table public.push_subscriptions add constraint push_subscriptions_auth_check CHECK ((length(auth) <= 100));
alter table public.push_subscriptions add constraint push_subscriptions_endpoint_check CHECK (((endpoint ~ '^https://'::text) AND (length(endpoint) <= 2000)));
alter table public.push_subscriptions add constraint push_subscriptions_hour_check CHECK (((hour >= 0) AND (hour <= 23)));
alter table public.push_subscriptions add constraint push_subscriptions_lang_check CHECK ((lang = ANY (ARRAY['tr'::text, 'en'::text, 'de'::text, 'fr'::text, 'ar'::text])));
alter table public.push_subscriptions add constraint push_subscriptions_p256dh_check CHECK ((length(p256dh) <= 200));
alter table public.push_subscriptions add constraint push_subscriptions_tz_check CHECK ((length(tz) <= 64));
alter table public.question_reports add constraint question_reports_app_build_check CHECK (((app_build IS NULL) OR (char_length(app_build) <= 40)));
alter table public.question_reports add constraint question_reports_lang_check CHECK (((lang IS NULL) OR (char_length(lang) <= 8)));
alter table public.question_reports add constraint question_reports_note_check CHECK (((note IS NULL) OR (char_length(note) <= 500)));
alter table public.question_reports add constraint question_reports_question_id_check CHECK (((char_length(question_id) >= 3) AND (char_length(question_id) <= 80)));
alter table public.question_reports add constraint question_reports_question_text_check CHECK (((question_text IS NULL) OR (char_length(question_text) <= 600)));
alter table public.question_reports add constraint question_reports_reason_check CHECK ((reason = ANY (ARRAY['wrong_answer'::text, 'two_correct'::text, 'typo'::text, 'translation'::text, 'other'::text])));
alter table public.retired_questions add constraint retired_questions_question_id_check CHECK (((char_length(question_id) >= 3) AND (char_length(question_id) <= 80)));
alter table public.halkas add constraint halkas_owner_fkey FOREIGN KEY (owner) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.league_players add constraint league_players_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.league_results add constraint league_results_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.league_scores add constraint league_scores_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.progress add constraint progress_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.push_subscriptions add constraint push_subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX league_scores_group ON public.league_scores USING btree (week, tier, group_no);
CREATE INDEX push_subscriptions_hour_idx ON public.push_subscriptions USING btree (hour);
CREATE INDEX question_reports_qid ON public.question_reports USING btree (question_id);

CREATE OR REPLACE FUNCTION public.delete_my_account()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  delete from auth.users where id = uid;
end;
$function$;
-- called by signed-in learners only

CREATE OR REPLACE FUNCTION public.halka_board()
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare uid uuid := auth.uid(); w text := public.league_week(); h halkas; rows json; total int; members int;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 select hk.* into h from halkas hk join league_players lp on lp.halka_id=hk.id where lp.user_id=uid;
 if h.id is null then return json_build_object('halka',null); end if;
 select json_agg(x order by x.xp desc, x.nickname), coalesce(sum(x.xp),0), count(*) into rows,total,members from (
  select lp.nickname, lp.companion, coalesce(s.xp,0) as xp, lp.user_id=uid as me
  from league_players lp left join league_scores s on s.user_id=lp.user_id and s.week=w where lp.halka_id=h.id) x;
 return json_build_object('halka',json_build_object('code',h.code,'name',h.name,'owner',h.owner=uid),'week',w,'rows',rows,'total',total,'goal',greatest(members,1)*300);
end $function$;
-- called by signed-in learners only

CREATE OR REPLACE FUNCTION public.halka_create(p_name text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare uid uuid := auth.uid(); nm text := public.league_clean_name(p_name); c text; hid uuid;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 if nm is null then raise exception 'bad_name'; end if;
 if not exists(select 1 from league_players where user_id=uid) then raise exception 'no_profile'; end if;
 loop c := translate(upper(substr(md5(gen_random_uuid()::text),1,6)),'01','XY'); exit when not exists(select 1 from halkas where code=c); end loop;
 insert into halkas(code,name,owner) values(c,nm,uid) returning id into hid;
 update league_players set halka_id=hid where user_id=uid;
 return json_build_object('code',c,'name',nm);
end $function$;
-- called by signed-in learners only

CREATE OR REPLACE FUNCTION public.halka_join(p_code text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare uid uuid := auth.uid(); h halkas; n int;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 if not exists(select 1 from league_players where user_id=uid) then raise exception 'no_profile'; end if;
 select * into h from halkas where code=upper(btrim(p_code));
 if h.id is null then raise exception 'not_found'; end if;
 select count(*) into n from league_players where halka_id=h.id;
 if n>=20 then raise exception 'full'; end if;
 update league_players set halka_id=h.id where user_id=uid;
 return json_build_object('code',h.code,'name',h.name);
end $function$;
-- called by signed-in learners only

CREATE OR REPLACE FUNCTION public.halka_leave()
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ update league_players set halka_id=null where user_id=auth.uid() $function$;
-- called by signed-in learners only

CREATE OR REPLACE FUNCTION public.league_board()
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare uid uuid := auth.uid(); w text := public.league_week(); me league_scores; res json; last json; p league_players;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 select * into p from league_players where user_id=uid;
 select * into me from league_scores where week=w and user_id=uid;
 select row_to_json(r) into last from (select week,rank,group_size,xp,old_tier,new_tier,seen from league_results where user_id=uid order by week desc limit 1) r;
 if me.user_id is null then
  return json_build_object('week',w,'tier',coalesce(p.tier,0),'nickname',p.nickname,'rows','[]'::json,'last',last);
 end if;
 select json_agg(x order by x.xp desc, x.nickname) into res from (
  select lp.nickname, lp.companion, s.xp, (s.user_id=uid) as me from league_scores s join league_players lp on lp.user_id=s.user_id
  where s.week=w and s.tier=me.tier and s.group_no=me.group_no) x;
 return json_build_object('week',w,'tier',me.tier,'nickname',p.nickname,'rows',coalesce(res,'[]'::json),'last',last);
end $function$;
-- called by signed-in learners only

CREATE OR REPLACE FUNCTION public.league_clean_name(n text)
 RETURNS text
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'pg_catalog', 'public'
AS $function$
declare s text := btrim(regexp_replace(coalesce(n,''),'\s+',' ','g'));
begin
 s := regexp_replace(s,'[^[:alnum:] ._çğıöşüÇĞİÖŞÜâîûäöüßéèêàçÀ-ÿء-ي-]','','g');
 s := left(s,20);
 if char_length(s)<2 then return null; end if;
 if lower(s) ~ '(amk|aq|orospu|piç|pic|sik|yarra|göt|got|fuck|shit|bitch|nigg|cunt|porn|allah|peygamber|admin|ilnura)' then return null; end if;
 return s;
end $function$;

CREATE OR REPLACE FUNCTION public.league_close(p_week text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare n int;
begin
 with ranked as (
  select s.user_id,s.xp,s.tier,count(*) over (partition by s.tier,s.group_no) as sz,
   row_number() over (partition by s.tier,s.group_no order by s.xp desc, s.updated_at) as rk
  from league_scores s where s.week=p_week),
 moved as (
  select user_id,xp,tier,sz,rk,
   case when xp>0 and rk<=5 and sz>=2 then least(tier+1,4)
        when sz>=10 and rk>sz-5 then greatest(tier-1,0) else tier end::smallint as nt from ranked),
 ins as (insert into league_results(week,user_id,rank,group_size,xp,old_tier,new_tier)
  select p_week,user_id,rk,sz,xp,tier,nt from moved on conflict do nothing returning user_id,new_tier)
 update league_players lp set tier=ins.new_tier from ins where lp.user_id=ins.user_id;
 get diagnostics n = row_count; return n;
end $function$;

CREATE OR REPLACE FUNCTION public.league_seen(p_week text)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ update league_results set seen=true where user_id=auth.uid() and week=p_week $function$;
-- called by signed-in learners only

CREATE OR REPLACE FUNCTION public.league_submit(p_xp integer, p_nickname text, p_companion text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare uid uuid := auth.uid(); w text := public.league_week(); nm text; t smallint; g int; cap int; cur int;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 nm := public.league_clean_name(p_nickname);
 insert into league_players(user_id,nickname,companion) values(uid,coalesce(nm,'Yolcu'),left(coalesce(p_companion,'owl'),20))
  on conflict(user_id) do update set nickname=coalesce(nm,league_players.nickname),companion=left(coalesce(p_companion,league_players.companion),20),updated_at=now();
 select tier into t from league_players where user_id=uid;
 cap := 900 * (extract(isodow from now() at time zone 'UTC')::int);
 select xp into cur from league_scores where week=w and user_id=uid;
 if cur is null then
  perform pg_advisory_xact_lock(hashtext(w||':'||t));
  select s.group_no into g from league_scores s where s.week=w and s.tier=t group by s.group_no having count(*)<30 order by s.group_no limit 1;
  if g is null then select coalesce(max(group_no),0)+1 into g from league_scores where week=w and tier=t; end if;
  insert into league_scores(week,user_id,tier,group_no,xp) values(w,uid,t,g,least(greatest(coalesce(p_xp,0),0),cap));
 else
  update league_scores set xp=greatest(cur,least(greatest(coalesce(p_xp,0),0),cap)),updated_at=now() where week=w and user_id=uid;
 end if;
 return json_build_object('ok',true,'nickname_ok',nm is not null);
end $function$;
-- called by signed-in learners only

CREATE OR REPLACE FUNCTION public.league_week(ts timestamp with time zone DEFAULT now())
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'pg_catalog', 'public'
AS $function$ select to_char(ts at time zone 'UTC','IYYY-"W"IW') $function$;

CREATE OR REPLACE FUNCTION public.progress_touch()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  new.revision := old.revision + 1;
  new.updated_at := now();
  new.user_id := old.user_id;
  new.created_at := old.created_at;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.push_sub_limit()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if (select count(*) from public.push_subscriptions where user_id = new.user_id) >= 5 then
    raise exception 'too many push subscriptions' using errcode = '23514';
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.push_sub_touch()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin new.updated_at := now(); new.user_id := old.user_id; return new; end $function$;

revoke all on function public.delete_my_account() from public, anon, authenticated;
grant execute on function public.delete_my_account() to authenticated;
revoke all on function public.halka_board() from public, anon, authenticated;
grant execute on function public.halka_board() to authenticated;
revoke all on function public.halka_create(p_name text) from public, anon, authenticated;
grant execute on function public.halka_create(p_name text) to authenticated;
revoke all on function public.halka_join(p_code text) from public, anon, authenticated;
grant execute on function public.halka_join(p_code text) to authenticated;
revoke all on function public.halka_leave() from public, anon, authenticated;
grant execute on function public.halka_leave() to authenticated;
revoke all on function public.league_board() from public, anon, authenticated;
grant execute on function public.league_board() to authenticated;
revoke all on function public.league_close(p_week text) from public, anon, authenticated;
revoke all on function public.league_seen(p_week text) from public, anon, authenticated;
grant execute on function public.league_seen(p_week text) to authenticated;
revoke all on function public.league_submit(p_xp integer, p_nickname text, p_companion text) from public, anon, authenticated;
grant execute on function public.league_submit(p_xp integer, p_nickname text, p_companion text) to authenticated;
revoke all on function public.progress_touch() from public, anon, authenticated;
revoke all on function public.push_sub_limit() from public, anon, authenticated;
revoke all on function public.push_sub_touch() from public, anon, authenticated;

CREATE TRIGGER progress_touch_trg BEFORE UPDATE ON public.progress FOR EACH ROW EXECUTE FUNCTION progress_touch();
CREATE TRIGGER push_sub_limit_trg BEFORE INSERT ON public.push_subscriptions FOR EACH ROW EXECUTE FUNCTION push_sub_limit();
CREATE TRIGGER push_sub_touch_trg BEFORE UPDATE ON public.push_subscriptions FOR EACH ROW EXECUTE FUNCTION push_sub_touch();
create policy "anyone can ask to be told when Premium opens" on public.premium_interest for insert to anon,authenticated with check (((user_id IS NULL) OR (user_id = auth.uid())));
create policy "progress_update_own" on public.progress for update to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy "progress_select_own" on public.progress for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy "progress_insert_own" on public.progress for insert to authenticated with check ((( SELECT auth.uid() AS uid) = user_id));
create policy "progress_delete_own" on public.progress for delete to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy "push_sub_delete_own" on public.push_subscriptions for delete to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy "push_sub_update_own" on public.push_subscriptions for update to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy "push_sub_insert_own" on public.push_subscriptions for insert to authenticated with check ((( SELECT auth.uid() AS uid) = user_id));
create policy "push_sub_select_own" on public.push_subscriptions for select to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy "anyone can send a question report" on public.question_reports for insert to anon,authenticated with check (((user_id IS NULL) OR (user_id = auth.uid())));
create policy "everyone can read retired questions" on public.retired_questions for select to anon,authenticated using (true);

grant insert on public.premium_interest, public.question_reports to anon, authenticated;
grant select on public.retired_questions to anon, authenticated;
grant select,insert,update,delete on public.progress, public.push_subscriptions to authenticated;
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
