begin;
do $$
declare
  customer uuid:='2e687688-b840-4fc3-88fe-2ad8d206b716';
  job bigint;
  prefix text;
begin
  perform set_config('request.jwt.claim.sub',customer::text,true);
  insert into public.listings(owner,category,problems,area,city,district)
    values(customer,'klima',array['Synthetic'],'Test','Mersin','Mezitli') returning id into job;
  prefix:=customer::text||'/'||job||'/';
  set local role authenticated;
  insert into public.listing_photos(listing_id,owner,path,sort_order)
    select job,customer,prefix||i||'.png',i from generate_series(0,4) i;
  insert into public.listing_photos(listing_id,owner,path,sort_order)
    values(job,customer,prefix||'0.png',0) on conflict(path) do nothing;
  begin
    insert into public.listing_photos(listing_id,owner,path,sort_order)
      values(job,customer,prefix||'extra.png',0);
    raise exception 'Sixth photo accepted';
  exception when check_violation then null; end;
  if (select count(*) from public.listing_photos where listing_id=job)<>5 then
    raise exception 'Unexpected listing photo count';
  end if;
  reset role;
end $$;
rollback;
