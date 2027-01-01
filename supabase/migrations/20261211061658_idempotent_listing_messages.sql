begin;

alter table public.messages add column client_request_id uuid;
create unique index messages_sender_request_uidx
  on public.messages(sender, client_request_id) where client_request_id is not null;

create function public.send_listing_message(
  p_listing_id bigint,
  p_body text,
  p_client_request_id uuid
)
returns public.messages
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_sender uuid := auth.uid();
  v_message public.messages;
begin
  if v_sender is null or not public.is_active_user() then
    raise exception 'Aktif oturum gerekli' using errcode = '42501';
  end if;
  if p_client_request_id is null or p_listing_id is null
     or p_body is null or btrim(p_body) = '' or char_length(p_body) > 1000 then
    raise exception 'Geçerli bir mesaj gerekli' using errcode = '22023';
  end if;

  select * into v_message from public.messages
  where sender = v_sender and client_request_id = p_client_request_id;
  if not found then
    -- Keep the existing INSERT RLS and avoid UPDATE on retries.
    insert into public.messages (listing_id, sender, body, client_request_id)
    values (p_listing_id, v_sender, p_body, p_client_request_id)
    on conflict (sender, client_request_id) where client_request_id is not null do nothing
    returning * into v_message;

    if not found then
      select * into v_message from public.messages
      where sender = v_sender and client_request_id = p_client_request_id;
    end if;
  end if;

  if v_message.id is null then
    raise exception 'Mesaj kaydı doğrulanamadı' using errcode = '42501';
  end if;
  if v_message.listing_id is distinct from p_listing_id or v_message.body is distinct from p_body then
    raise exception 'Bu gönderim kimliği farklı bir mesaj için kullanıldı' using errcode = 'PT409';
  end if;
  return v_message;
end;
$$;

revoke all on function public.send_listing_message(bigint, text, uuid) from public, anon;
grant execute on function public.send_listing_message(bigint, text, uuid) to authenticated;
notify pgrst, 'reload schema';

commit;
