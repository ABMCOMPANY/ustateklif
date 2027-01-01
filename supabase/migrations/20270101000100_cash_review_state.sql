begin;
-- Only an active party to the selected job can see its own status.
create function expert_security.cash_review_state(p_ids bigint[])
returns table (listing_id bigint, needs_review boolean)
language sql stable security definer set search_path='' as $$
  select p.listing_id, exists(
    select from finance_internal.reconciliation_errors r where r.id=p.id
  )
  from public.payment_transactions p
  where auth.uid() is not null and public.is_active_user()
    and p.listing_id=any(p_ids) and p.method='cash'
    and auth.uid() in (p.customer_id,p.pro_id)
    and public.can_message_listing(p.listing_id)
$$;
revoke all on function expert_security.cash_review_state(bigint[]) from public,anon;
grant execute on function expert_security.cash_review_state(bigint[]) to authenticated;

create function public.cash_review_state(p_ids bigint[])
returns table (listing_id bigint, needs_review boolean)
language sql stable security invoker set search_path='' as $$
  select * from expert_security.cash_review_state(p_ids)
$$;
revoke all on function public.cash_review_state(bigint[]) from public,anon;
grant execute on function public.cash_review_state(bigint[]) to authenticated;
notify pgrst,'reload schema';
commit;
