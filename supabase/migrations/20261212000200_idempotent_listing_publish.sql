begin;

-- Keep request identifiers out of listing feeds and realtime payloads.
create table public.listing_publish_requests (
  owner uuid not null,
  client_request_id uuid not null,
  listing_id bigint not null unique references public.listings(id) on delete cascade,
  primary key (owner, client_request_id)
);
alter table public.listing_publish_requests enable row level security;
revoke all on public.listing_publish_requests from public, anon, authenticated;
grant select, insert on public.listing_publish_requests to authenticated;

create policy "read own publish requests" on public.listing_publish_requests
  for select to authenticated using (owner = (select auth.uid()) and public.is_active_user());
create policy "record own publish requests" on public.listing_publish_requests
  for insert to authenticated with check (
    owner = (select auth.uid()) and public.is_active_user()
    and exists (select 1 from public.listings l where l.id = listing_id and l.owner = (select auth.uid()))
  );

create function public.publish_listing(
  p_client_request_id uuid, p_category text, p_problems text[], p_note text,
  p_city text, p_district text, p_neighborhood text, p_when_text text
)
returns public.listings
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_owner uuid := auth.uid();
  v_listing public.listings;
begin
  if v_owner is null or not public.is_active_user() then
    raise exception 'Aktif oturum gerekli' using errcode = '42501';
  end if;
  if p_client_request_id is null then
    raise exception 'Yayın isteği kimliği gerekli' using errcode = '22023';
  end if;

  -- Serialize only retries of this request, before any listing/notification trigger.
  perform pg_advisory_xact_lock(hashtextextended(v_owner::text || p_client_request_id::text, 0));
  select l.* into v_listing from public.listing_publish_requests r
    join public.listings l on l.id = r.listing_id and l.owner = r.owner
    where r.owner = v_owner and r.client_request_id = p_client_request_id;
  if not found then
    insert into public.listings(owner, category, problems, note,
      area, city, district, neighborhood, when_text)
    values (v_owner, p_category, p_problems, p_note,
      concat_ws(', ', nullif(p_neighborhood, ''), p_district, p_city),
      p_city, p_district, p_neighborhood, p_when_text)
    returning * into v_listing;
    insert into public.listing_publish_requests(owner, client_request_id, listing_id)
    values (v_owner, p_client_request_id, v_listing.id);
  else
    if (v_listing.category, v_listing.problems, v_listing.note, v_listing.city,
        v_listing.district, v_listing.neighborhood, v_listing.when_text)
       is distinct from
       (p_category, p_problems, p_note, p_city, p_district, p_neighborhood, p_when_text) then
      raise exception 'Bu yayın isteği farklı bir ilan için kullanıldı' using errcode = 'PT409';
    end if;
  end if;
  return v_listing;
end;
$$;

revoke all on function public.publish_listing(uuid,text,text[],text,text,text,text,text) from public, anon;
grant execute on function public.publish_listing(uuid,text,text[],text,text,text,text,text) to authenticated;
notify pgrst, 'reload schema';

commit;
