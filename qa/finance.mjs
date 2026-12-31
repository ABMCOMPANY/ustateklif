import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
export const customer='2e687688-b840-4fc3-88fe-2ad8d206b716', expert='994f3165-3682-47a5-86a4-85cda75353b7'
const other='2d79e6e0-0ce6-4fed-abf1-e156d2bd2a5b'
const template=readFileSync('qa/finance-fixture.sql','utf8')
export function financeFixture(index=0,withPartner=false){
 assert(Number.isInteger(index)&&index>=0&&index<=99999999)
 return template.replaceAll('{{prefix}}',String(index).padStart(8,'0'))
  .replaceAll('{{promotion}}',index?'F019TEST'+index:'F019TEST')
  .replaceAll('{{partner}}',withPartner?"(select id from public.partners where slug='nex019b')":"null")
  .replaceAll('{{method}}',withPartner?'card':'cash')
}
export const setup=financeFixture()
export const due=153387
export const checks=setup+`
do $check$
declare
 lid bigint:=(select listing_id from _s6_ids);
 pid uuid:=(select id from public.payment_transactions where listing_id=lid);
 early bigint:=(select legacy_listing_id from _s6_ids);
begin
 if not exists(select from public.payment_transactions where id=pid and payable_amount=1533.87 and discount_amount=216.13)
 then raise exception 'cent rounding %',(select payable_amount from public.payment_transactions where id=pid); end if;
 if has_function_privilege('authenticated','public.confirm_cash_payment(bigint)','execute')
 or has_function_privilege('anon','public.confirm_cash_payment(bigint,bigint)','execute')
 or has_table_privilege('authenticated','public.payment_transactions','update')
 or has_table_privilege('authenticated','public.listing_payment_choices','insert')
 or has_schema_privilege('authenticated','finance_internal','usage')
 then raise exception 'ACL'; end if;
 set local role authenticated;
 insert into public.support_requests(user_id,subject,message,appointment_listing_id,appointment_revision,appointment_issue)
 select auth.uid(),'Appointment','Synthetic case',lid,revision,'reschedule' from public.listing_appointments where listing_id=lid;
 if not found then raise exception 'Missing appointment'; end if;
 begin
   insert into public.support_requests(user_id,subject,message,appointment_listing_id,appointment_revision,appointment_issue)
    select auth.uid(),'Repeated','Synthetic case',lid,revision,'reschedule' from public.listing_appointments where listing_id=lid;
   raise exception 'Duplicate appointment ticket';
 exception when unique_violation then null; end;
 begin
   insert into public.support_requests(user_id,subject,message,appointment_listing_id,appointment_revision,appointment_issue)
    select auth.uid(),'Stale','Synthetic case',lid,revision-1,'cancel' from public.listing_appointments where listing_id=lid;
   raise exception 'Stale appointment context';
 exception when insufficient_privilege then null; end;
 begin perform public.confirm_cash_payment(lid); raise exception 'legacy'; exception when insufficient_privilege then null; end;
 begin perform public.confirm_cash_payment(early,180000); raise exception 'early'; exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claim.sub','${other}',true);
 begin perform public.confirm_cash_payment(lid,153387); raise exception 'outsider'; exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claim.sub','${customer}',true);
 begin perform public.confirm_cash_payment(lid,null); raise exception 'missing amount'; exception when sqlstate 'PT409' then null; end;
 begin perform public.confirm_cash_payment(lid,153389); raise exception 'wrong amount'; exception when sqlstate 'PT409' then null; end;
 perform public.confirm_cash_payment(lid,153387);
 perform public.confirm_cash_payment(lid,153387);
 if (select status from public.payment_transactions where id=pid) is distinct from 'cash_pending' then raise exception 'premature'; end if;
 perform set_config('request.jwt.claim.sub','${expert}',true);
 begin perform public.confirm_cash_payment(lid,153386); raise exception 'different second amount'; exception when sqlstate 'PT409' then null; end;
 reset role;
 if (select count(*) from finance_internal.journal where payment_id=pid and kind='customer_cash' and actor='${customer}' and cash_kurus=153387)<>1
 or exists(select from finance_internal.journal where payment_id=pid and kind in ('expert_cash','cash_complete'))
 then raise exception 'mismatched approval'; end if;
 begin update public.payment_transactions set commission_percent=case when commission_percent=0 then 1 else 0 end,
   platform_commission_amount=case when commission_percent=0 then round(payable_amount/100,2) else 0 end
   where id=pid;
   raise exception 'commission change'; exception when check_violation then null; end;
 begin update public.payment_transactions set discount_amount=discount_amount+0.01,
   payable_amount=payable_amount-0.01,cash_amount=cash_amount-0.01,
   platform_commission_amount=round((payable_amount-0.01)*commission_percent/100,2) where id=pid;
   raise exception 'repriced after approval'; exception when sqlstate 'PT409' then null; end;
 set local role authenticated;
 perform public.confirm_cash_payment(lid,153387);
 perform public.confirm_cash_payment(lid,153387);
 reset role;
 if (select count(*) from finance_internal.journal where payment_id=pid and kind in ('customer_cash','expert_cash','cash_complete') and due_kurus=153387)<>3
 or (select count(*) from public.payment_events where payment_id=pid and new_status='paid')<>1
 or (select status from public.payment_transactions where id=pid) is distinct from 'paid'
 then raise exception 'cash ledger'; end if;
 if exists(select from finance_internal.reconciliation_errors) then raise exception 'reconciliation'; end if;
 begin
   update public.listing_payment_choices set pro_cash_confirmed_at=null where listing_id=lid;
   if not exists(select from finance_internal.reconciliation_errors where id=pid) then raise exception 'missing reconciliation error'; end if;
   raise sqlstate 'T0001';
 exception when sqlstate 'T0001' then null; end;
 begin update finance_internal.journal set due_kurus=0 where payment_id=pid; raise exception 'rewrite'; exception when sqlstate '55000' then null; end;
 begin delete from public.payment_events where payment_id=pid; raise exception 'delete'; exception when sqlstate '55000' then null; end;
 begin update public.payment_transactions set gross_amount=1 where id=pid; raise exception 'price'; exception when check_violation then null; end;
end $check$;
rollback;`
