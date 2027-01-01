begin;
-- Fail the upgrade on conflicting open requests rather than choosing one silently.
alter table public.account_deletion_requests
 drop constraint account_deletion_requests_user_id_status_key,
 drop constraint account_deletion_requests_user_id_fkey,
 alter column user_id drop not null,
 add constraint account_deletion_requests_user_id_fkey foreign key(user_id)
   references auth.users(id) on delete set null;
create unique index one_open_deletion_per_user on public.account_deletion_requests(user_id)
 where status in ('pending','processing');

create function expert_security.deletion_lifecycle() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if old.user_id is distinct from new.user_id then
   -- Only detach a deleted Auth identity. Never transfer requests between users.
   if new.user_id is not null or exists(select 1 from auth.users where id=old.user_id)
     then raise check_violation; end if;
   new.reason:=null;
   new.admin_note:=null;
   return new;
 end if;
 if old.status in ('completed','rejected') or new.status=old.status
    or (new.status='rejected' and new.user_id is null)
    or new.status='pending' or (new.status='completed' and
      (old.status<>'processing' or new.user_id is not null or
       coalesce(new.admin_note,'') !~ '^[A-Za-z0-9_-]{3,80}$'))
    then raise check_violation; end if;
 if old.user_id=auth.uid() or not expert_security.live_session()
   then raise insufficient_privilege; end if;
 return new;
end $$;
revoke all on function expert_security.deletion_lifecycle() from public,anon,authenticated,service_role;
create trigger deletion_lifecycle before update of status,user_id on public.account_deletion_requests
 for each row execute function expert_security.deletion_lifecycle();

-- Operator-only restart point. No identity, reason or evidence text leaves this view.
create view expert_security.deletion_progress with (security_invoker=true) as
 select d.id,d.status,d.created_at,d.user_id is null as auth_detached,
 array(select k from unnest(array['retention','sessions','objects','profile','auth']) k
       where not exists(select 1 from expert_security.deletion_receipts r
                        where r.request_id=d.id and r.system_name=k)) as remaining
 from public.account_deletion_requests d where d.status in ('pending','processing');
revoke all on expert_security.deletion_progress from public,anon,authenticated,service_role;
commit;
