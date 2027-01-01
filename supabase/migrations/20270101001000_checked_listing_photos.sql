begin;
create table expert_security.photo_checks (
 object_id uuid primary key, checked_at timestamptz not null default now()
);
alter table expert_security.photo_checks enable row level security;
revoke all on expert_security.photo_checks from public,anon,authenticated,service_role;

-- The trusted validator binds approval to an immutable Storage object, never just a name.
create function expert_security.check_photo(p_owner uuid,p_path text,p_object uuid)
returns boolean language sql security definer set search_path='' as $$
 with approved as (
 insert into expert_security.photo_checks(object_id)
 select o.id from storage.objects o where o.id=p_object and o.name=p_path
 and o.bucket_id='listing-photos' and o.owner_id=p_owner::text
 and split_part(p_path,'/',1)=p_owner::text
 on conflict(object_id) do update set checked_at=now() returning object_id
 ) select exists(select from approved)
$$;
revoke all on function expert_security.check_photo(uuid,text,uuid) from public,anon,authenticated;
grant usage on schema expert_security to service_role;
grant execute on function expert_security.check_photo(uuid,text,uuid) to service_role;
create function public.record_photo_check(p_owner uuid,p_path text,p_object uuid)
returns boolean language sql security invoker set search_path='' as $$
 select expert_security.check_photo(p_owner,p_path,p_object)
$$;
revoke all on function public.record_photo_check(uuid,text,uuid) from public,anon,authenticated;
grant execute on function public.record_photo_check(uuid,text,uuid) to service_role;

create function expert_security.photo_action(p_path text,p_action text)
returns boolean language plpgsql volatile security definer set search_path='' as $$
begin
 if auth.uid() is null or split_part(p_path,'/',1)<>auth.uid()::text then return false; end if;
 perform pg_advisory_xact_lock(hashtextextended('photo:'||p_path,0));
 if p_action='unlink' then
   return not exists(select from public.listing_photos where path=p_path);
 end if;
 return exists(select from storage.objects o join expert_security.photo_checks c on c.object_id=o.id
  where o.bucket_id='listing-photos' and o.name=p_path and o.owner_id=auth.uid()::text);
end $$;
revoke all on function expert_security.photo_action(text,text) from public,anon;
grant execute on function expert_security.photo_action(text,text) to authenticated;
create policy checked_listing_photo on public.listing_photos as restrictive for insert to authenticated
 with check(split_part(path,'/',2)=listing_id::text and expert_security.photo_action(path,'publish'));
create policy preserve_linked_photos on storage.objects as restrictive for delete to authenticated
 using(bucket_id<>'listing-photos' or expert_security.photo_action(name,'unlink'));
create policy immutable_photo_objects on storage.objects as restrictive for update to authenticated
 using(bucket_id<>'listing-photos') with check(bucket_id<>'listing-photos');
create policy no_replacement_of_linked_photos on storage.objects as restrictive for insert to authenticated
 with check(bucket_id<>'listing-photos' or expert_security.photo_action(name,'unlink'));

-- Return only this owner's abandoned uploads. Deletion still passes the Storage API and RLS.
create function public.stale_listing_uploads() returns table(path text)
language sql stable security invoker set search_path='' as $$
 select o.name from storage.objects o
 where o.bucket_id='listing-photos' and o.owner_id=auth.uid()::text
 and o.name like auth.uid()::text||'/%' and o.created_at<now()-interval '24 hours'
 and o.name ~ '/[0-9]+/beta-[0-9a-f]{64}[.]jpg$'
 and not exists(select from public.listing_photos p where p.path=o.name)
 order by o.created_at limit 25
$$;
revoke all on function public.stale_listing_uploads() from public,anon;
grant execute on function public.stale_listing_uploads() to authenticated;
notify pgrst,'reload schema';
commit;
