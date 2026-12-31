begin;
-- AFTER INSERT does not count a duplicate path ignored by an idempotent retry.
create function expert_security.check_listing_photo_count() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('listing-photo:'||new.listing_id::text,0));
  if (select count(*) from public.listing_photos where listing_id=new.listing_id)>5 then
    raise exception 'Bir ilana en fazla 5 fotoğraf eklenebilir.' using errcode='23514';
  end if;
  return null;
end $$;
revoke all on function expert_security.check_listing_photo_count() from public,anon,authenticated;
create trigger enforce_listing_photo_limit after insert or update of listing_id on public.listing_photos
for each row execute function expert_security.check_listing_photo_count();
commit;
