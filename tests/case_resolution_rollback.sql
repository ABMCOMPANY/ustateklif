begin;
do $$
declare
  operator uuid:='994f3165-3682-47a5-86a4-85cda75353b7';
  subject_id uuid:=gen_random_uuid();
  customer uuid:='2e687688-b840-4fc3-88fe-2ad8d206b716';
  deletion_id uuid;
  support_id uuid;
begin
  insert into public.admin_users(user_id) values (operator) on conflict do nothing;
  insert into auth.users(id,email,raw_user_meta_data) values(subject_id,subject_id::text||'@example.invalid','{}');
  insert into public.account_deletion_requests(user_id,reason) values (subject_id,'synthetic') returning id into deletion_id;
  insert into public.support_requests(user_id,subject,message) values (customer,'Synthetic','Synthetic case') returning id into support_id;
  update public.support_requests set created_at='2027-01-01 14:00+03' where id=support_id;
  if (select response_due_at from public.support_requests where id=support_id) is distinct from '2027-01-04 14:00+03'::timestamptz then raise exception 'Weekend target'; end if;
  update public.support_requests set category='safety' where id=support_id;
  if (select response_due_at from public.support_requests where id=support_id) is distinct from '2027-01-01 15:00+03'::timestamptz then raise exception 'Safety target'; end if;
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
  set local role authenticated;
  perform public.admin_set_deletion_request_status(deletion_id,'processing',null);
  reset role;
  begin
    insert into public.account_deletion_requests(user_id) values(subject_id);
    raise exception 'Duplicate request';
  exception when unique_violation then null; end;
  insert into expert_security.deletion_receipts(request_id,system_name,reference)
  select deletion_id,n,'synthetic-ref' from unnest(array['sessions','objects','profile','auth','retention']) n;
  set local role authenticated;
  begin
    perform public.admin_set_deletion_request_status(deletion_id,'completed','SYNTHETIC-01');
    raise exception 'Closed while identity still exists';
  exception when check_violation then null; end;
  reset role;
  delete from auth.users where id=subject_id;
  if not exists(select from public.account_deletion_requests where id=deletion_id and user_id is null and reason is null)
    or not exists(select from expert_security.deletion_progress where id=deletion_id and auth_detached and cardinality(remaining)=0)
    then raise exception 'Missing or unredacted request'; end if;
  set local role authenticated;
  perform public.admin_set_deletion_request_status(deletion_id,'completed','SYNTHETIC-01');
  perform public.admin_update_support_request(support_id,'resolved','Synthetic answer');
  begin
    perform public.admin_update_support_request(support_id,'resolved','Another answer');
    raise exception 'Overwrote final answer';
  exception when sqlstate 'PT409' then null; end;
  reset role;
  if (select count(*) from expert_security.case_events where actor=operator and request_id in(deletion_id,support_id))<>3 then
    raise exception 'Missing case records';
  end if;
end $$;
rollback;
