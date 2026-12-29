-- Who is removed from a circle still knows its code and could come straight back. The circle gets a new code with every
-- removal; the founder sees it in the app at once (the board is read again after the removal). Members stay in the circle.
create or replace function public.halka_remove(p_pid uuid) returns void
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); hid uuid; c text;
begin
 if uid is null then raise exception 'not_signed_in'; end if;
 select h.id into hid from league_players lp join halkas h on h.id=lp.halka_id where lp.pid=p_pid and h.owner=uid and lp.user_id<>uid for update of h;
 if hid is null then raise exception 'not_found'; end if;
 update league_players set halka_id=null where pid=p_pid and halka_id=hid;
 loop c := translate(upper(substr(md5(gen_random_uuid()::text),1,6)),'01','XY'); exit when not exists(select 1 from halkas where code=c); end loop;
 update halkas set code=c where id=hid;
end $function$;
revoke all on function public.halka_remove(uuid) from public, anon;
grant execute on function public.halka_remove(uuid) to authenticated;
