-- Synthetic users only. Run on an isolated database after applying migrations.
begin;
do $test$
declare
  customer uuid := gen_random_uuid();
  other_user uuid := gen_random_uuid();
  request_id uuid := gen_random_uuid();
  job public.listings;
  replay public.listings;
  photo text;
begin
  insert into auth.users(id,email,raw_user_meta_data)
    select u,u||'@example.invalid',jsonb_build_object('name','Test '||u)
    from unnest(array[customer,other_user]) u;
  if has_function_privilege('anon','public.publish_listing(uuid,text,text[],text,text,text,text,text)','execute')
    or has_table_privilege('anon','public.listing_publish_requests','select')
    or has_table_privilege('authenticated','public.listing_publish_requests','update,delete,truncate')
    then raise exception 'Publish privileges'; end if;

  perform set_config('request.jwt.claim.sub',customer::text,true);
  execute 'set local role authenticated';
  select * into job from public.publish_listing(request_id,'klima',array['Bakım'],'Test ilanı','Aydın','Efeler','','Bugün');
  select * into replay from public.publish_listing(request_id,'klima',array['Bakım'],'Test ilanı','Aydın','Efeler','','Bugün');
  if job.id is null or replay.id is distinct from job.id or job.owner is distinct from customer
     or job.area is distinct from 'Efeler, Aydın' or (select count(*) from public.listings where owner=customer)<>1
     then raise exception 'Publish replay'; end if;
  begin
    perform public.publish_listing(request_id,'klima',array['Bakım'],'Değişiklik','Aydın','Efeler','','Bugün');
    raise exception 'Reused request id with changed content';
  exception when sqlstate 'PT409' then null;
  end;
  begin
    perform public.publish_listing(null,'klima',array['Bakım'],'Test ilanı','Aydın','Efeler','','Bugün');
    raise exception 'Missing request id';
  exception when sqlstate '22023' then null;
  end;

  photo := customer||'/'||job.id||'/test.jpg';
  insert into storage.objects(bucket_id,name,owner_id) values('listing-photos',photo,customer::text);
  reset role;
  perform public.record_photo_check(customer,photo,(select id from storage.objects where name=photo));
  set local role authenticated;
  for i in 1..2 loop
    insert into public.listing_photos(listing_id,owner,path,sort_order)
      values(job.id,customer,photo,0) on conflict(path) do nothing;
  end loop;
  if (select count(*) from public.listing_photos where listing_id=job.id)<>1
    then raise exception 'Photo metadata replay'; end if;

  perform set_config('request.jwt.claim.sub',other_user::text,true);
  if exists(select from public.listing_publish_requests where client_request_id=request_id)
    then raise exception 'Request visible to other customer'; end if;
  select * into replay from public.publish_listing(request_id,'klima',array['Bakım'],'Test ilanı','Aydın','Efeler','','Bugün');
  if replay.id=job.id or replay.owner is distinct from other_user
    then raise exception 'Request ownership'; end if;
  execute 'reset role';
end $test$;
rollback;
