begin;
-- A bounded counter per account and action. No message text, addresses or IPs.
create table expert_security.write_windows(
 actor uuid references auth.users(id) on delete cascade,
 action_name text, window_start timestamptz not null, used integer not null,
 primary key(actor,action_name)
);
alter table expert_security.write_windows enable row level security;
revoke all on expert_security.write_windows from public,anon,authenticated,service_role;
create function expert_security.count_write() returns trigger
language plpgsql security definer set search_path='' as $$
declare who uuid:=auth.uid(); maximum integer:=tg_argv[0]::integer;
begin
 if who is null then return null; end if;
 insert into expert_security.write_windows as w(actor,action_name,window_start,used)
 values(who,tg_table_name,clock_timestamp(),1)
 on conflict(actor,action_name) do update set
  used=case when w.window_start<=excluded.window_start-interval '60 seconds' then 1 else w.used+1 end,
  window_start=case when w.window_start<=excluded.window_start-interval '60 seconds'
                    then excluded.window_start else w.window_start end
 where w.used<maximum or w.window_start<=excluded.window_start-interval '60 seconds';
 if not found then raise exception 'İşlem sınırına ulaşıldı. Bir dakika sonra tekrar dene.' using errcode='PT429'; end if;
 return null;
end $$;
revoke all on function expert_security.count_write() from public,anon,authenticated;
-- AFTER INSERT avoids charging successful idempotent retries twice.
create trigger beta_write_limit after insert on public.messages for each row execute function expert_security.count_write('30');
create trigger beta_write_limit after insert on public.preselection_messages for each row execute function expert_security.count_write('20');
create trigger beta_write_limit after insert on public.listings for each row execute function expert_security.count_write('10');
create trigger beta_write_limit after insert on public.quotes for each row execute function expert_security.count_write('20');
create trigger beta_write_limit after insert on public.support_requests for each row execute function expert_security.count_write('5');
create trigger beta_write_limit after insert on public.reports for each row execute function expert_security.count_write('5');
commit;
