begin;

create temporary table _s6_ids(
  listing_id bigint,
  quote_id bigint,
  legacy_listing_id bigint,
  legacy_quote_id bigint
) on commit drop;
grant select on _s6_ids to authenticated;

with l as (
  insert into public.listings(partner_id,owner,category,problems,note,area,city,district,neighborhood,when_text)
  values (
    {{partner}},'2e687688-b840-4fc3-88fe-2ad8d206b716','klima',array['Bakım'],
    'Sprint 6 rollback testi','Efeler, Aydın','Aydın','Efeler','','Yarın'
  ) returning id
)
insert into _s6_ids(listing_id) select id from l;

with q as (
  insert into public.quotes(listing_id,pro,price,eta,note,payment_methods)
  select listing_id,'994f3165-3682-47a5-86a4-85cda75353b7',1750,
         'Yarın','Bakım dahil',array['cash']
  from _s6_ids
  returning id
)
update _s6_ids set quote_id=(select id from q);

select set_config('request.jwt.claim.sub','2e687688-b840-4fc3-88fe-2ad8d206b716',true);
select public.select_quote(listing_id,quote_id) from _s6_ids;
select public.select_quote(listing_id,quote_id) from _s6_ids;

select public.set_listing_payment_choice(listing_id,'cash') from _s6_ids;
select public.set_listing_payment_choice(listing_id,'cash') from _s6_ids;
insert into public.promotions(code,title,discount_type,discount_value,status)
 values('{{promotion}}','Test','percent',12.35,'active');
select public.apply_promotion_to_selected_listing('{{promotion}}',listing_id) from _s6_ids;

with l as (
  insert into public.listings(owner,category,problems,note,area,city,district,neighborhood,when_text)
  values (
    '2e687688-b840-4fc3-88fe-2ad8d206b716','klima',array['Montaj'],
    'Legacy seçim rollback testi','Efeler, Aydın','Aydın','Efeler','','Yarın'
  ) returning id
)
update _s6_ids set legacy_listing_id=(select id from l);

with q as (
  insert into public.quotes(listing_id,pro,price,eta,note,payment_methods)
  select legacy_listing_id,'994f3165-3682-47a5-86a4-85cda75353b7',1800,
         'Yarın','Legacy ödeme yolu',array['{{method}}']
  from _s6_ids
  returning id
)
update _s6_ids set legacy_quote_id=(select id from q);

select set_config('request.jwt.claim.sub','2e687688-b840-4fc3-88fe-2ad8d206b716',true);
select public.choose_quote_with_payment(legacy_listing_id,legacy_quote_id,'{{method}}',null,null) from _s6_ids;

select set_config('request.jwt.claim.sub','2d79e6e0-0ce6-4fed-abf1-e156d2bd2a5b',true);

select set_config('request.jwt.claim.sub','2e687688-b840-4fc3-88fe-2ad8d206b716',true);
select public.propose_listing_appointment((select listing_id from _s6_ids),now()+interval '1 day',0);

select set_config('request.jwt.claim.sub','994f3165-3682-47a5-86a4-85cda75353b7',true);

select public.accept_listing_appointment((select listing_id from _s6_ids),1);

select set_config('request.jwt.claim.sub','2e687688-b840-4fc3-88fe-2ad8d206b716',true);

select set_config('request.jwt.claim.sub','994f3165-3682-47a5-86a4-85cda75353b7',true);
select public.advance_listing_workflow((select listing_id from _s6_ids),'en_route',2,'{{prefix}}-0000-4000-8000-000000000002');
select public.advance_listing_workflow((select listing_id from _s6_ids),'en_route',2,'{{prefix}}-0000-4000-8000-000000000002');

select public.advance_listing_workflow((select listing_id from _s6_ids),'in_progress',3,'{{prefix}}-0000-4000-8000-000000000003');
select public.advance_listing_workflow((select listing_id from _s6_ids),'completion_requested',4,'{{prefix}}-0000-4000-8000-000000000004');

select set_config('request.jwt.claim.sub','2e687688-b840-4fc3-88fe-2ad8d206b716',true);
select public.advance_listing_workflow((select listing_id from _s6_ids),'completed',5,'{{prefix}}-0000-4000-8000-000000000005');
select public.advance_listing_workflow((select listing_id from _s6_ids),'completed',5,'{{prefix}}-0000-4000-8000-000000000005');
