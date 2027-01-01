begin;
-- Operator attestations only. No personal text, uploaded files or tokens in this log.
create table expert_security.case_events(
 seq bigint generated always as identity primary key,
 case_type text not null,
 request_id uuid not null,
 actor uuid not null,
 from_state text not null,
 to_state text not null,
 recorded_at timestamptz not null default clock_timestamp()
);
alter table expert_security.case_events enable row level security;
revoke all on expert_security.case_events from public,anon,authenticated,service_role;
create function expert_security.log_case_change() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null or public.is_admin() is not true then raise insufficient_privilege; end if;
  if tg_table_name='account_deletion_requests' then
    if new.status='completed' and nullif(btrim(new.admin_note),'') is null then
      raise exception 'Silme işleminin kanıt kaydı gerekli.' using errcode='23514';
    end if;
  elsif new.status='closed' and new.admin_response is null then
    new.admin_response:=old.admin_response;
  elsif new.status='resolved' and nullif(btrim(new.admin_response),'') is null then
    raise exception 'Çözüm yanıtı gerekli.' using errcode='23514';
  end if;
  insert into expert_security.case_events(case_type,request_id,actor,from_state,to_state)
  values(tg_table_name,new.id,auth.uid(),old.status,new.status);
  return new;
end $$;
revoke all on function expert_security.log_case_change() from public,anon,authenticated;
create trigger record_support_change before update of status on public.support_requests
 for each row execute function expert_security.log_case_change();
create trigger record_deletion_change before update of status on public.account_deletion_requests
 for each row execute function expert_security.log_case_change();
commit;
