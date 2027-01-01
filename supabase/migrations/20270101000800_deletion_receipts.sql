begin;
-- Evidence is written by a trusted off-client operator after each system confirms.
create table expert_security.deletion_receipts(
 request_id uuid not null,
 system_name text not null check(system_name in ('sessions','objects','profile','auth','retention')),
 reference text not null check(length(btrim(reference)) between 3 and 120),
 verified_at timestamptz not null default now(),
 primary key(request_id,system_name)
);
alter table expert_security.deletion_receipts enable row level security;
revoke all on expert_security.deletion_receipts from public,anon,authenticated,service_role;
create function expert_security.require_deletion_receipts() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if old.status='completed' and (new.status,new.admin_note) is distinct from (old.status,old.admin_note) then
   raise check_violation;
 end if;
 if new.status='completed' and (select count(*) from expert_security.deletion_receipts where request_id=new.id)<>5 then
   raise exception 'Silme için beş ayrı işlem kaydı gerekiyor' using errcode='23514';
 end if;
 return new;
end $$;
revoke all on function expert_security.require_deletion_receipts() from public,anon,authenticated;
create trigger check_deletion_receipts before update of status,admin_note on public.account_deletion_requests
 for each row execute function expert_security.require_deletion_receipts();
revoke insert on public.account_deletion_requests from authenticated;
grant insert(user_id,reason) on public.account_deletion_requests to authenticated;
commit;
