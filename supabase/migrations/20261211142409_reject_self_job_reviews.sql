begin;

create or replace function public.submit_job_review(
  p_listing_id bigint,
  p_rating integer,
  p_comment text,
  p_client_request_id uuid
)
returns public.job_reviews
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_listing public.listings%rowtype;
  v_quote public.quotes%rowtype;
  v_workflow public.listing_workflows%rowtype;
  v_existing public.job_reviews%rowtype;
  v_result public.job_reviews%rowtype;
  v_comment text := nullif(btrim(coalesce(p_comment, '')), '');
begin
  if v_uid is null or not public.is_active_user() then
    raise exception 'Aktif oturum gerekli' using errcode = '42501';
  end if;
  if p_client_request_id is null then
    raise exception 'İstek kimliği gerekli';
  end if;
  if p_rating is null or p_rating not between 1 and 5 then
    raise exception 'Puan 1 ile 5 arasında olmalı';
  end if;
  if v_comment is not null and char_length(v_comment) > 1000 then
    raise exception 'Yorum en fazla 1000 karakter olabilir';
  end if;

  select * into v_listing
  from public.listings
  where id = p_listing_id
  for update;

  if v_listing.id is null or v_listing.owner <> v_uid
     or v_listing.status <> 'done' or v_listing.chosen_quote is null then
    raise exception 'Bu iş için doğrulanmış yorum bırakamazsın' using errcode = '42501';
  end if;

  select * into v_quote
  from public.quotes
  where id = v_listing.chosen_quote and listing_id = v_listing.id;

  if v_quote.id is null or v_quote.pro is null then
    raise exception 'Bu iş için doğrulanmış yorum bırakamazsın' using errcode = '42501';
  end if;
  if v_quote.pro = v_uid then
    raise exception 'Kendi hesabını değerlendiremezsin' using errcode = '42501';
  end if;

  select * into v_workflow
  from public.listing_workflows
  where listing_id = p_listing_id
  for update;

  if v_workflow.state is distinct from 'completed'
     or v_workflow.customer_id is distinct from v_uid
     or v_workflow.professional_id is distinct from v_quote.pro then
    raise exception 'Bu iş için doğrulanmış yorum bırakamazsın' using errcode = '42501';
  end if;

  select * into v_existing
  from public.job_reviews
  where listing_id = p_listing_id
  for update;

  if v_existing.listing_id is not null then
    if v_existing.customer_id = v_uid
       and v_existing.client_request_id = p_client_request_id then
      if v_existing.rating is distinct from p_rating or v_existing.comment is distinct from v_comment then
        raise exception 'İstek kimliği farklı bir değerlendirme için kullanılmış' using errcode = 'PT409';
      end if;
      return v_existing;
    end if;
    raise exception 'Bu iş için daha önce yorum yapıldı';
  end if;

  insert into public.job_reviews(
    listing_id, customer_id, professional_id, rating, comment, client_request_id
  ) values (
    p_listing_id, v_uid, v_quote.pro, p_rating, v_comment, p_client_request_id
  ) returning * into v_result;

  -- Keep the legacy aggregate path working without making listings.rating the
  -- source of review authorization.
  update public.listings set rating = p_rating where id = p_listing_id;

  return v_result;
end;
$$;

commit;
