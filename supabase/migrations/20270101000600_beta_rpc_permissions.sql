begin;
-- Hosted role grants can survive a PUBLIC revoke. Limit this to app functions.
revoke execute on function public.admin_dashboard(),public.admin_set_identity(uuid,boolean),
 public.admin_set_account_status(uuid,text),public.is_admin(),public.sync_my_verification(),
 public.is_active_user(),public.admin_set_partner_categories(uuid,text[]),
 public.admin_upsert_partner_with_categories(text,text,text,text[]),public.can_message_listing(bigint)
 from public,anon;
grant execute on function public.admin_dashboard(),public.admin_set_identity(uuid,boolean),
 public.admin_set_account_status(uuid,text),public.is_admin(),public.sync_my_verification(),
 public.is_active_user(),public.admin_set_partner_categories(uuid,text[]),
 public.admin_upsert_partner_with_categories(text,text,text,text[]),public.can_message_listing(bigint)
 to authenticated;
notify pgrst,'reload schema';
commit;
