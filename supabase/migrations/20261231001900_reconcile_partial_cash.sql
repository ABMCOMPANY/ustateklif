begin;

create or replace view finance_internal.reconciliation_errors as
select p.id,p.listing_id
from public.payment_transactions p
left join public.listing_payment_choices c on c.listing_id=p.listing_id
left join public.job_agreement_snapshots a on a.listing_id=p.listing_id
left join lateral (
 select * from finance_internal.journal j where j.payment_id=p.id order by seq desc limit 1
) j on true
where (p.quote_id,p.customer_id,p.method,p.discount_amount)
 is distinct from (c.quote_id,c.customer_id,c.method,c.discount_amount)
 or (p.quote_id,p.customer_id,p.pro_id,p.gross_amount)
 is distinct from (a.quote_id,a.customer_id,a.professional_id,a.quote_price)
 or (p.gross_amount*100,p.discount_amount*100,p.payable_amount*100,p.provider_amount*100,
     p.cash_amount*100,p.platform_commission_amount*100,p.commission_percent,p.status)
 is distinct from (j.gross_kurus,j.discount_kurus,j.due_kurus,j.provider_kurus,
     j.cash_kurus,j.commission_kurus,j.rate,j.payment_status)
 -- Legacy timestamps lack a matching declaration. A normal first
 -- confirmation has a journal entry and can still await the other party.
 or (p.method='cash' and p.status='cash_pending' and (
   c.cash_confirmed_at is not null
   or (c.customer_cash_confirmed_at is not null and not exists (
     select from finance_internal.journal h where h.payment_id=p.id
       and h.kind='customer_cash' and h.actor=p.customer_id and h.cash_kurus=p.cash_amount*100))
   or (c.pro_cash_confirmed_at is not null and not exists (
     select from finance_internal.journal h where h.payment_id=p.id
       and h.kind='expert_cash' and h.actor=p.pro_id and h.cash_kurus=p.cash_amount*100))
 ))
 or (p.method='cash' and p.status='paid' and (
   p.paid_at is null or c.cash_confirmed_at is null or c.customer_cash_confirmed_at is null
   or c.pro_cash_confirmed_at is null
   or 3<>(select count(*) from finance_internal.journal h where h.payment_id=p.id
     and h.kind in ('customer_cash','expert_cash','cash_complete') and h.cash_kurus=p.cash_amount*100)
   or 1<>(select count(*) from public.payment_events e where e.payment_id=p.id and e.new_status='paid')
 ));
revoke all on finance_internal.reconciliation_errors from public,anon,authenticated,service_role;
notify pgrst,'reload schema';
commit;
