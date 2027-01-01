begin;

-- No provider calls. Entries describe plans and declared cash, not bank settlements.
create schema finance_internal;
revoke all on schema finance_internal from public, anon, authenticated;
create table finance_internal.journal(
 seq bigint generated always as identity primary key,
 payment_id uuid not null references public.payment_transactions(id) on delete restrict,
 kind text not null check(kind in ('opening','plan','change','customer_cash','expert_cash','cash_complete')),
 actor uuid,
 gross_kurus bigint not null, discount_kurus bigint not null, due_kurus bigint not null,
 cash_kurus bigint not null, provider_kurus bigint not null, commission_kurus bigint not null,
 rate numeric(5,2) not null, payment_status text not null,
 recorded_at timestamptz not null default clock_timestamp(),
 check(gross_kurus=discount_kurus+due_kurus and due_kurus=cash_kurus+provider_kurus),
 check(least(gross_kurus,discount_kurus,due_kurus,cash_kurus,provider_kurus,commission_kurus)>=0)
);
create unique index single_cash_fact on finance_internal.journal(payment_id,kind)
 where kind in ('customer_cash','expert_cash','cash_complete');
create index journal_payment on finance_internal.journal(payment_id,seq);
revoke all on finance_internal.journal from public,anon,authenticated,service_role;
revoke insert, update, delete, truncate on public.payment_transactions, public.payment_events,
 public.payment_attempts, public.listing_payment_choices from public,anon,authenticated;

create function finance_internal.immutable() returns trigger language plpgsql set search_path='' as $$
begin
 raise exception 'Finans geçmişi değiştirilemez' using errcode='55000';
end $$;
create trigger lock_journal before update or delete or truncate on finance_internal.journal
 for each statement execute function finance_internal.immutable();
create trigger lock_events before update or delete or truncate on public.payment_events
 for each statement execute function finance_internal.immutable();

create function finance_internal.record_fact(p public.payment_transactions,k text)
returns void language sql set search_path='' as $$
 insert into finance_internal.journal(payment_id,kind,actor,gross_kurus,discount_kurus,due_kurus,
  cash_kurus,provider_kurus,commission_kurus,rate,payment_status)
 values(p.id,k,auth.uid(),p.gross_amount*100,p.discount_amount*100,p.payable_amount*100,
  p.cash_amount*100,p.provider_amount*100,p.platform_commission_amount*100,p.commission_percent,p.status);
$$;
select finance_internal.record_fact(p,'opening') from public.payment_transactions p;

alter table public.payment_transactions add constraint exact_payment_amounts check (
 gross_amount=payable_amount+discount_amount and payable_amount=provider_amount+cash_amount
 and platform_commission_amount=round(payable_amount*commission_percent/100,2)
 and gross_amount<'Infinity'::numeric and platform_commission_amount<'Infinity'::numeric
 and case method when 'cash' then provider_amount=0 when 'card' then cash_amount=0
 else deposit_percent is not null and provider_amount=round(payable_amount*deposit_percent/100,2) end
);

create function finance_internal.guard_plan() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if not exists(select from public.job_agreement_snapshots a
  join public.listings l on l.id=a.listing_id and l.chosen_quote=a.quote_id and l.owner=a.customer_id
  join public.quotes q on q.id=a.quote_id and q.listing_id=l.id and q.pro=a.professional_id
  where a.listing_id=new.listing_id and a.quote_id=new.quote_id and a.customer_id=new.customer_id
  and a.professional_id=new.pro_id and a.quote_price=new.gross_amount and q.price=a.quote_price) then
  raise exception 'Ödeme ile iş anlaşması uyuşmuyor' using errcode='23514';
 end if;
 if tg_op='UPDATE' then
  if (old.id,old.listing_id,old.quote_id,old.customer_id,old.pro_id,old.method,old.gross_amount,old.partner_id,
      old.commission_percent,old.deposit_percent) is distinct from
     (new.id,new.listing_id,new.quote_id,new.customer_id,new.pro_id,new.method,new.gross_amount,new.partner_id,
      new.commission_percent,new.deposit_percent) then
    raise exception 'Anlaşma koşulları değiştirilemez' using errcode='23514';
  end if;
  if old.discount_amount is distinct from new.discount_amount and
     (old.status not in ('cash_pending','pending_provider','planned') or old.provider_payment_id is not null
      or exists(select from public.payment_attempts where payment_id=old.id)
      or exists(select from finance_internal.journal where payment_id=old.id and kind in ('customer_cash','expert_cash'))) then
    raise exception 'Ödeme başladıktan sonra tutar değiştirilemez' using errcode='PT409';
  end if;
 end if;
 return new;
end $$;
create trigger guard_payment before insert or update on public.payment_transactions
 for each row execute function finance_internal.guard_plan();

create function finance_internal.capture() returns trigger language plpgsql security definer set search_path='' as $$
begin
 perform finance_internal.record_fact(new,case when tg_op='INSERT' then 'plan'
  when new.method='cash' and new.status='paid' and old.status is distinct from 'paid' then 'cash_complete'
  else 'change' end);
 return new;
end $$;
create trigger record_payment after insert or update on public.payment_transactions
 for each row execute function finance_internal.capture();

-- Cash confirmation must never run plan creation again with a later partner rate.
drop trigger trg_sync_payment_transaction on public.listing_payment_choices;
create trigger trg_sync_payment_transaction after insert or update of method,deposit_percent,promotion_id,discount_amount
 on public.listing_payment_choices for each row execute function public.sync_payment_transaction_from_choice();

revoke execute on function public.confirm_cash_payment(bigint) from public,anon,authenticated,service_role;
create function public.confirm_cash_payment(p_listing_id bigint,p_expected_kurus bigint)
returns public.listing_payment_choices language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid();
 c public.listing_payment_choices;
 p public.payment_transactions;
 k text;
begin
 if u is null or public.is_active_user() is not true then raise insufficient_privilege; end if;
 perform 1 from public.listings l join public.listing_workflows w on w.listing_id=l.id
 join public.quotes q on q.id=l.chosen_quote and q.listing_id=l.id
 where l.id=p_listing_id and l.status='done' and w.state='completed' and w.completed_at is not null
 and l.owner=w.customer_id and q.pro=w.professional_id and u in (l.owner,q.pro)
 and public.can_message_listing(l.id) for update of l,w;
 if not found then raise exception 'Tamamlanan işin tarafları onay verebilir' using errcode='42501'; end if;

 select * into c from public.listing_payment_choices where listing_id=p_listing_id for update;
 select * into p from public.payment_transactions where listing_id=p_listing_id for update;
 if p.id is null or c.listing_id is null or c.method<>'cash' or p.method<>'cash'
  or p.quote_id<>c.quote_id or p.customer_id<>c.customer_id or u not in (p.customer_id,p.pro_id)
  or p.status not in ('cash_pending','paid') or p.cash_amount<=0
  or p.cash_amount*100 is distinct from p_expected_kurus::numeric then
  raise exception 'Ödeme kaydını ve tutarı yeniden kontrol et' using errcode='PT409';
 end if;
 k:=case when u=p.customer_id then 'customer_cash' else 'expert_cash' end;
 if exists(select from finance_internal.journal where payment_id=p.id and kind=k and actor=u and cash_kurus=p_expected_kurus) then
  return c;
 end if;
 if p.status<>'cash_pending' or c.cash_confirmed_at is not null or
   (c.customer_cash_confirmed_at is not null and not exists(select from finance_internal.journal where payment_id=p.id and kind='customer_cash'))
   or (c.pro_cash_confirmed_at is not null and not exists(select from finance_internal.journal where payment_id=p.id and kind='expert_cash')) then
  raise exception 'Eski ödeme kaydı inceleme gerektiriyor' using errcode='PT409';
 end if;
 perform finance_internal.record_fact(p,k);
 update public.listing_payment_choices set
   customer_cash_confirmed_at=case when u=p.customer_id then clock_timestamp() else customer_cash_confirmed_at end,
   pro_cash_confirmed_at=case when u=p.pro_id then clock_timestamp() else pro_cash_confirmed_at end
 where listing_id=p_listing_id returning * into c;
 if c.customer_cash_confirmed_at is not null and c.pro_cash_confirmed_at is not null then
  update public.listing_payment_choices set cash_confirmed_at=clock_timestamp() where listing_id=p_listing_id returning * into c;
  update public.payment_transactions set status='paid',paid_at=c.cash_confirmed_at,updated_at=c.cash_confirmed_at where id=p.id;
  insert into public.payment_events(payment_id,event_type,old_status,new_status)
    values(p.id,'cash_confirmed',p.status,'paid');
 end if;
 return c;
end $$;
revoke all on function public.confirm_cash_payment(bigint,bigint) from public,anon;
grant execute on function public.confirm_cash_payment(bigint,bigint) to authenticated;

-- Internal exception report, never exposed as an end-user RPC.
create view finance_internal.reconciliation_errors as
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
