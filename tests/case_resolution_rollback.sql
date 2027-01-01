begin;
do $$
declare
  operator uuid:='994f3165-3682-47a5-86a4-85cda75353b7';
  customer uuid:='2e687688-b840-4fc3-88fe-2ad8d206b716';
  deletion_id uuid;
  support_id uuid;
begin
  insert into public.admin_users(user_id) values (operator) on conflict do nothing;
  insert into public.account_deletion_requests(user_id) values (customer) returning id into deletion_id;
  insert into public.support_requests(user_id,subject,message) values (customer,'Synthetic','Synthetic case') returning id into support_id;
  perform set_config('request.jwt.claim.sub',operator::text,true);
  set local role authenticated;
  begin
    perform public.admin_set_deletion_request_status(deletion_id,'completed',null);
    raise exception 'Missing reference accepted';
  exception when check_violation then null; end;
  begin
    perform public.admin_set_deletion_request_status(deletion_id,'completed','SYNTHETIC-01');
    raise exception 'Unverified closure';
  exception when check_violation then null; end;
  reset role;
  insert into expert_security.deletion_receipts(request_id,system_name,reference)
  select deletion_id,n,'synthetic-ref' from unnest(array['sessions','objects','profile','auth','retention']) n;
  set local role authenticated;
  perform public.admin_set_deletion_request_status(deletion_id,'completed','SYNTHETIC-01');
  perform public.admin_update_support_request(support_id,'resolved','Synthetic answer');
  reset role;
  if (select count(*) from expert_security.case_events where actor=operator and request_id in(deletion_id,support_id))<>2 then
    raise exception 'Missing case records';
  end if;
end $$;
rollback;
