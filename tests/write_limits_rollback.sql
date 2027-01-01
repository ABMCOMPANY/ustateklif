begin;
do $$
declare who uuid:='2e687688-b840-4fc3-88fe-2ad8d206b716';
begin
 perform set_config('request.jwt.claim.sub',who::text,true);
 set local role authenticated;
 for i in 1..5 loop
  insert into public.support_requests(user_id,subject,message) values(who,'Example','Synthetic case '||i);
 end loop;
 begin
  insert into public.support_requests(user_id,subject,message) values(who,'Example','Over budget');
  raise exception 'Write over budget';
 exception when sqlstate 'PT429' then null; end;
 reset role;
 update expert_security.write_windows set window_start=now()-interval '61 seconds' where actor=who;
 set local role authenticated;
 insert into public.support_requests(user_id,subject,message) values(who,'Example','Fresh window');
 reset role;
end $$;
rollback;
