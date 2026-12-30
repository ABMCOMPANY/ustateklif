begin;

-- Reject missing workflow state and stale client revisions without changing role or payment rules.

create or replace function public.advance_listing_workflow(
  p_listing_id bigint,
  p_target_state text,
  p_expected_revision bigint,
  p_client_request_id uuid
)
returns public.listing_workflows
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_listing public.listings%rowtype;
  v_quote public.quotes%rowtype;
  v_workflow public.listing_workflows%rowtype;
  v_result public.listing_workflows%rowtype;
  v_expected_state text;
  v_required_actor uuid;
  v_recipient uuid;
  v_type text;
  v_title text;
  v_body text;
begin
  if v_uid is null or not public.is_active_user() then
    raise exception 'Aktif oturum gerekli' using errcode = '42501';
  end if;
  if p_client_request_id is null then
    raise exception 'İstek kimliği gerekli';
  end if;
  if p_target_state is null or p_target_state not in ('en_route','in_progress','completion_requested','completed') then
    raise exception 'Geçersiz iş durumu';
  end if;

  select * into v_listing
  from public.listings
  where id = p_listing_id
  for update;

  if v_listing.id is null or v_listing.chosen_quote is null then
    raise exception 'Seçilmiş uzmanı olan bir iş bulunamadı' using errcode = '42501';
  end if;

  select * into v_quote
  from public.quotes
  where id = v_listing.chosen_quote and listing_id = v_listing.id;

  select * into v_workflow
  from public.listing_workflows
  where listing_id = p_listing_id
  for update;

  if v_quote.id is null or v_workflow.listing_id is null
     or v_workflow.customer_id <> v_listing.owner
     or v_workflow.professional_id <> v_quote.pro
     or v_uid not in (v_listing.owner, v_quote.pro) then
    raise exception 'Bu iş akışı için yetkin yok' using errcode = '42501';
  end if;

  if v_workflow.last_actor_id = v_uid
     and v_workflow.last_client_request_id = p_client_request_id then
    if v_workflow.last_action = p_target_state then
      return v_workflow;
    end if;
    raise exception 'İstek kimliği başka bir işlemde kullanılmış';
  end if;

  if v_listing.status <> 'chosen'
     or public.is_blocked(v_listing.owner, v_quote.pro)
     or (
       select count(*) from public.profiles p
       where p.id in (v_listing.owner, v_quote.pro)
         and p.account_status = 'active'
     ) <> 2 then
    raise exception 'Taraflar bu iş akışını değiştiremez' using errcode = '42501';
  end if;

  if v_workflow.revision is distinct from p_expected_revision then
    raise exception 'İş durumu değişti. Ekranı yenileyip tekrar dene' using errcode = 'PT409';
  end if;

  case p_target_state
    when 'en_route' then
      v_expected_state := 'scheduled';
      v_required_actor := v_quote.pro;
      v_recipient := v_listing.owner;
      v_type := 'workflow_en_route';
      v_title := 'Uzman yola çıktı';
      v_body := 'Seçtiğin uzman randevu için yola çıktı.';
    when 'in_progress' then
      v_expected_state := 'en_route';
      v_required_actor := v_quote.pro;
      v_recipient := v_listing.owner;
      v_type := 'workflow_in_progress';
      v_title := 'İş başladı';
      v_body := 'Seçtiğin uzman işe başladığını bildirdi.';
    when 'completion_requested' then
      v_expected_state := 'in_progress';
      v_required_actor := v_quote.pro;
      v_recipient := v_listing.owner;
      v_type := 'workflow_completion_requested';
      v_title := 'Uzman tamamlandığını bildirdi';
      v_body := 'Uzman işi tamamladığını bildirdi. Onayını bekliyor.';
    when 'completed' then
      v_expected_state := 'completion_requested';
      v_required_actor := v_listing.owner;
      v_recipient := v_quote.pro;
      v_type := 'workflow_completed';
      v_title := 'Müşteri işi onayladı';
      v_body := 'Müşteri işin tamamlandığını onayladı.';
  end case;

  if v_uid <> v_required_actor then
    raise exception 'Bu durum değişikliğini yapmaya yetkin yok' using errcode = '42501';
  end if;
  if v_workflow.state <> v_expected_state then
    raise exception 'İş bu adıma geçmeye uygun değil';
  end if;

  update public.listing_workflows
  set state = p_target_state,
      revision = revision + 1,
      last_actor_id = v_uid,
      last_action = p_target_state,
      last_client_request_id = p_client_request_id,
      updated_at = now(),
      completed_at = case when p_target_state = 'completed' then now() else null end
  where listing_id = p_listing_id
  returning * into v_result;

  if p_target_state = 'completed' then
    update public.listings
    set status = 'done'
    where id = p_listing_id
      and status = 'chosen'
      and chosen_quote = v_listing.chosen_quote;

    if not found then
      raise exception 'İlan tamamlanmaya uygun değil' using errcode = '40001';
    end if;
  end if;

  insert into public.notifications(user_id,type,title,body,listing_id,actor_id)
  values(v_recipient,v_type,v_title,v_body,p_listing_id,v_uid);

  return v_result;
end;
$$;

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

  select * into v_workflow
  from public.listing_workflows
  where listing_id = p_listing_id
  for update;

  if v_quote.id is null or v_workflow.state is distinct from 'completed'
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
