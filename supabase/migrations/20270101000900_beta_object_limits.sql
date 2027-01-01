begin;
-- Includes unlinked objects. Serialize reservations by uploader for the beta.
create function expert_security.photo_capacity(object_name text) returns boolean
language plpgsql volatile security definer set search_path='' as $$
declare who uuid:=auth.uid(); folder text; n integer; total integer;
begin
 if who is null or public.is_active_user() is not true or
    split_part(object_name,'/',1)<>who::text or
    object_name !~ '^[a-f0-9-]+/[0-9]+/[a-zA-Z0-9_-]+[.](png|jpeg|jpg|webp)$' then return false; end if;
 folder:=split_part(object_name,'/',2);
 if not exists(select from public.listings where owner=who and id::text=folder and status='open') then return false; end if;
 perform pg_advisory_xact_lock(hashtextextended('beta-files:'||who::text,0));
 select count(*), count(*) filter(where split_part(o.name,'/',2)=folder)
 into total,n from storage.objects o
 where bucket_id='listing-photos' and o.name like who::text||'/%' and o.name<>object_name;
 return n<5 and total<25;
end $$;
revoke all on function expert_security.photo_capacity(text) from public,anon;
grant execute on function expert_security.photo_capacity(text) to authenticated;
create policy beta_listing_object_limit on storage.objects as restrictive for insert to authenticated
 with check(bucket_id<>'listing-photos' or expert_security.photo_capacity(name));
create index if not exists messages_listing_recent on public.messages(listing_id,id desc);
create index if not exists preselection_quote_recent on public.preselection_messages(quote_id,id desc);
create index if not exists support_user_cursor on public.support_requests(user_id,created_at desc,id desc);
commit;
