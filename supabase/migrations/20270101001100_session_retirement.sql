begin;
-- Validate the server-side session on every protected request, including after global logout.
create function expert_security.live_session() returns boolean
language plpgsql stable security definer set search_path='' as $$
declare
 claims jsonb:=nullif(current_setting('request.jwt.claims',true),'')::jsonb;
 actor uuid:=auth.uid();
begin
 if actor is null then return false; end if;
 -- Local direct DB administration has no gateway JWT. No API / Storage role qualifies.
 if claims is null then return session_user='postgres'; end if;
 if nullif(claims->>'session_id','') is null then return false; end if;
 return exists(select from auth.sessions s where s.id=(claims->>'session_id')::uuid
   and s.user_id=actor and (s.not_after is null or s.not_after>now()));
exception when invalid_text_representation then return false;
end $$;
revoke all on function expert_security.live_session() from public,anon;
grant execute on function expert_security.live_session() to authenticated;
create or replace function public.is_active_user() returns boolean
language sql security definer stable set search_path='' as $$
 select expert_security.live_session() and exists(select from public.profiles p
 where p.id=auth.uid() and p.account_status='active')
$$;
do $$
declare t text;
begin
 foreach t in array array[
  'account_deletion_requests','job_agreement_snapshots','job_reviews','listing_appointments',
  'listing_payment_choices','listing_photos','listing_publish_requests','listing_workflows',
  'listings','messages','notifications','partner_members','partners','payment_attempts',
  'payment_events','payment_transactions','preselection_messages','pro_stats',
  'professional_verifications','profiles','promo_redemptions','promotions','quote_counts',
  'quotes','reports','support_requests','user_blocks'
 ] loop
  execute format('create policy require_live_session on public.%I as restrictive for all to authenticated using ((select expert_security.live_session())) with check ((select expert_security.live_session()))',t);
 end loop;
end $$;
create policy require_live_session on storage.objects as restrictive for all to authenticated
 using (bucket_id not in ('listing-photos','verification-docs') or (select expert_security.live_session()))
 with check(bucket_id not in ('listing-photos','verification-docs') or (select expert_security.live_session()));
commit;
