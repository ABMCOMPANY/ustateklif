begin;
do $$
declare
 actor uuid:='2e687688-b840-4fc3-88fe-2ad8d206b716';
 sid uuid:=gen_random_uuid();
begin
 insert into auth.sessions(id,user_id,created_at,updated_at) values(sid,actor,now(),now());
 perform set_config('request.jwt.claim.sub',actor::text,true);
 perform set_config('request.jwt.claims',json_build_object('sub',actor,'session_id',sid)::text,true);
 set local role authenticated;
 if not public.is_active_user() or not exists(select from public.profiles where id=actor) then raise exception 'Live session missing'; end if;
 reset role;
 update auth.sessions set not_after=now()-interval '1 second' where id=sid;
 set local role authenticated;
 if public.is_active_user() or exists(select from public.profiles where id=actor) then raise exception 'Expired session'; end if;
 reset role;
 delete from auth.sessions where id=sid;
 set local role authenticated;
 if public.is_active_user() or exists(select from public.profiles where id=actor) then raise exception 'Retired session'; end if;
 reset role;
end $$;
rollback;
