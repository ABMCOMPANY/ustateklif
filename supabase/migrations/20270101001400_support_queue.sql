begin;
-- Deneme hedefleri, Türkiye saati. Hafta sonu yalnız normal taleplerde atlanır.
alter table public.support_requests add column response_due_at timestamptz generated always as (
 case when status in ('open','in_progress') then
   ((created_at at time zone 'Europe/Istanbul') +
     case when category='safety' then interval '1 hour'
       when extract(isodow from created_at at time zone 'Europe/Istanbul')=5 then interval '3 days'
       when extract(isodow from created_at at time zone 'Europe/Istanbul')=6 then interval '2 days'
       else interval '1 day' end) at time zone 'Europe/Istanbul'
 end
) stored;
create index support_response_due on public.support_requests(response_due_at asc nulls last,created_at desc,id desc);
create or replace function public.admin_update_support_request(p_request_id uuid,p_status text,p_response text default null)
returns void language plpgsql security definer set search_path='' as $$
declare answer text:=nullif(btrim(p_response),'');
begin
 if public.is_admin() is not true or public.is_active_user() is not true then raise insufficient_privilege; end if;
 if p_status is null or p_status not in ('in_progress','resolved','closed') or
    (p_status='resolved' and (answer is null or length(answer)>2000)) then raise check_violation; end if;
 update public.support_requests set status=p_status,
    admin_response=case when p_status='resolved' then answer else admin_response end,
    updated_at=now(),resolved_at=case when p_status='resolved' then now() else resolved_at end
 where id=p_request_id and user_id<>auth.uid() and
   ((p_status='in_progress' and status='open') or
    (p_status='resolved' and status in ('open','in_progress')) or
    (p_status='closed' and status='resolved' and admin_response is not null));
 if not found then raise exception 'Review current request' using errcode='PT409'; end if;
end $$;
notify pgrst,'reload schema';
commit;
