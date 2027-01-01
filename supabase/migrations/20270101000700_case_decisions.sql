begin;
alter table public.listing_appointments drop constraint listing_appointments_status_check,
 add constraint listing_appointments_status_check check(status in ('awaiting_customer','awaiting_expert','confirmed','released'));
alter table public.notifications drop constraint notifications_type_check,
 add constraint notifications_type_check check(type in ('quote','chosen','message','nearby_job','appointment_proposed','appointment_confirmed','preselection_message','workflow_en_route','workflow_in_progress','workflow_completion_requested','workflow_completed','appointment_released'));
create or replace function public.propose_listing_appointment(
  p_listing_id bigint,
  p_proposed_at timestamptz,
  p_expected_revision bigint
)
returns public.listing_appointments
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_listing public.listings%rowtype;
  v_quote public.quotes%rowtype;
  v_current public.listing_appointments%rowtype;
  v_result public.listing_appointments%rowtype;
  v_status text;
  v_recipient uuid;
  v_body text;
begin
  if v_uid is null or not public.is_active_user() then
    raise exception 'Aktif oturum gerekli' using errcode = '42501';
  end if;
  if p_proposed_at is null then
    raise exception 'Geçerli bir tarih ve saat seçmelisin';
  end if;
  if p_proposed_at <= now() then
    raise exception 'Randevu zamanı gelecekte olmalı';
  end if;
  if p_proposed_at > now() + interval '90 days' then
    raise exception 'Randevu en fazla 90 gün sonrası için önerilebilir';
  end if;

  select * into v_listing
  from public.listings
  where id = p_listing_id
  for update;

  if v_listing.id is null or v_listing.status <> 'chosen'
     or v_listing.chosen_quote is null then
    raise exception 'Randevu için önce uzman seçilmiş olmalı' using errcode = '42501';
  end if;

  select * into v_quote
  from public.quotes
  where id = v_listing.chosen_quote and listing_id = v_listing.id;

  if v_quote.id is null or v_uid not in (v_listing.owner, v_quote.pro)
     or public.can_message_listing(p_listing_id) is not true then
    raise exception 'Bu randevu için yetkin yok' using errcode = '42501';
  end if;

  select * into v_current
  from public.listing_appointments
  where listing_id = p_listing_id
  for update;

  v_status := case when v_uid = v_listing.owner
    then 'awaiting_expert' else 'awaiting_customer' end;

  -- Safe retry: the same proposal does not increment the revision or notify twice.
  if v_current.id is not null
     and v_current.status = v_status
     and v_current.proposed_by = v_uid
     and v_current.proposed_at = p_proposed_at then
    return v_current;
  end if;

  if v_current.id is null then
    if v_uid <> v_listing.owner then
      raise exception 'İlk randevu önerisini müşteri oluşturmalı' using errcode = '42501';
    end if;
    if coalesce(p_expected_revision, -1) <> 0 then
      raise exception 'Randevu bilgisi değişti. Ekranı yenileyip tekrar dene' using errcode = 'PT409';
    end if;

    insert into public.listing_appointments(
      listing_id, customer_id, professional_id, proposed_at,
      proposed_by, status, revision
    ) values (
      p_listing_id, v_listing.owner, v_quote.pro, p_proposed_at,
      v_uid, 'awaiting_expert', 1
    ) returning * into v_result;
    v_recipient := v_quote.pro;
    v_body := 'Müşteri ' || to_char(p_proposed_at at time zone 'Europe/Istanbul', 'DD.MM.YYYY HH24:MI') || ' için randevu önerdi.';
  else
    if v_current.status = 'confirmed' then
      raise exception 'Kesinleşmiş randevu bu ekrandan değiştirilemez';
    end if;
    if v_current.revision IS DISTINCT FROM p_expected_revision then
      raise exception 'Randevu bilgisi değişti. Ekranı yenileyip tekrar dene' using errcode = 'PT409';
    end if;
    if v_uid = v_listing.owner and v_current.status not in ('awaiting_customer','released') then
      raise exception 'Uzmanın yanıtı bekleniyor';
    end if;
    if v_uid = v_quote.pro and v_current.status <> 'awaiting_expert' then
      raise exception 'Müşterinin yanıtı bekleniyor';
    end if;

    update public.listing_appointments
    set proposed_at = p_proposed_at,
        proposed_by = v_uid,
        status = v_status,
        revision = revision + 1,
        confirmed_at = null,
        updated_at = now()
    where id = v_current.id
    returning * into v_result;

    if v_uid = v_listing.owner then
      v_recipient := v_quote.pro;
      v_body := 'Müşteri ' || to_char(p_proposed_at at time zone 'Europe/Istanbul', 'DD.MM.YYYY HH24:MI') || ' için yeni bir zaman önerdi.';
    else
      v_recipient := v_listing.owner;
      v_body := 'Uzman ' || to_char(p_proposed_at at time zone 'Europe/Istanbul', 'DD.MM.YYYY HH24:MI') || ' için alternatif bir zaman önerdi.';
    end if;
  end if;

  insert into public.notifications(user_id,type,title,body,listing_id,actor_id)
  values(v_recipient,'appointment_proposed','Yeni randevu önerisi',v_body,p_listing_id,v_uid);

  return v_result;
end;
$$;


create table expert_security.released_slots(
 listing_id bigint not null, revision bigint not null, proposed_at timestamptz not null,
 confirmed_at timestamptz not null, request_id uuid unique not null, operator_id uuid not null,
 reason text not null, released_at timestamptz not null default now(), primary key(listing_id,revision)
);
alter table expert_security.released_slots enable row level security;
revoke all on expert_security.released_slots from public,anon,authenticated,service_role;
create function expert_security.release_slot(ticket uuid,answer text) returns void
language plpgsql security definer set search_path='' as $$
declare c public.support_requests; a public.listing_appointments;
begin
 if auth.uid() is null or public.is_admin() is not true or public.is_active_user() is not true then raise insufficient_privilege; end if;
 if nullif(btrim(answer),'') is null or char_length(answer)>2000 then raise check_violation; end if;
 select * into c from public.support_requests where id=ticket for update;
 if exists(select from expert_security.released_slots where request_id=ticket) then return; end if;
 if c.appointment_issue is null or c.status not in ('open','in_progress') then raise exception 'Talep açık değil' using errcode='PT409'; end if;
 perform 1 from public.listings where id=c.appointment_listing_id and status='chosen' for update;
 if not found then raise exception 'İş değişti' using errcode='PT409'; end if;
 select * into a from public.listing_appointments where listing_id=c.appointment_listing_id for update;
 if not found or a.status<>'confirmed' or a.revision<>c.appointment_revision
 or c.user_id not in (a.customer_id,a.professional_id) or auth.uid() in (a.customer_id,a.professional_id)
 or (c.appointment_issue='no_show' and a.proposed_at>now()) then
   raise exception 'Randevu değişti veya işlem uygun değil' using errcode='PT409';
 end if;
 update public.listing_workflows set state='awaiting_appointment',revision=revision+1,
 last_actor_id=null,last_action='appointment_released',last_client_request_id=null,updated_at=now()
 where listing_id=a.listing_id and state='scheduled';
 if not found then raise exception 'Başlamış işin randevusu kaldırılamaz' using errcode='PT409'; end if;
 insert into expert_security.released_slots(listing_id,revision,proposed_at,confirmed_at,request_id,operator_id,reason)
 values(a.listing_id,a.revision,a.proposed_at,a.confirmed_at,ticket,auth.uid(),c.appointment_issue);
 update public.listing_appointments set status='released',revision=revision+1,confirmed_at=null,updated_at=now() where id=a.id;
 update public.support_requests set status='resolved',admin_response=btrim(answer),resolved_at=now(),updated_at=now() where id=ticket;
 insert into public.notifications(user_id,type,title,body,listing_id,actor_id)
 select recipient,'appointment_released','Randevu iptal edildi','İş devam ediyor. Müşteri yeni bir zaman önerebilir.',a.listing_id,null
 from unnest(array[a.customer_id,a.professional_id]) recipient;
end $$;
revoke all on function expert_security.release_slot(uuid,text) from public,anon;
grant execute on function expert_security.release_slot(uuid,text) to authenticated;
create function public.release_appointment_slot(ticket uuid,answer text) returns void
language sql security invoker set search_path='' as $$ select expert_security.release_slot(ticket,answer) $$;
revoke all on function public.release_appointment_slot(uuid,text) from public,anon;
grant execute on function public.release_appointment_slot(uuid,text) to authenticated;
notify pgrst,'reload schema';
commit;
