begin;
create view public.offer_thread_counts with (security_invoker=true) as
 select quote_id,count(*)::int as total,max(id) as latest,
        (count(*) filter(where sender_id=(select auth.uid())))::int as own_count,
        bool_or(sender_id=customer_id) as started
 from public.preselection_messages group by quote_id;
revoke all on public.offer_thread_counts from public,anon,authenticated;
grant select on public.offer_thread_counts to authenticated;
notify pgrst,'reload schema';
commit;
