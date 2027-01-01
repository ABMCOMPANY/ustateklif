-- Isolated role assertions. Synthetic rows only, including Auth and Storage metadata.
begin;
-- Existing review and ownership suite simulates the intake-enabled state only in rollback.
drop policy beta_document_hold on storage.objects;
drop policy beta_document_metadata_hold on public.professional_verifications;
DO $test$
DECLARE
  customer uuid:=gen_random_uuid(); stranger uuid:=gen_random_uuid();
  expert uuid:=gen_random_uuid(); other_expert uuid:=gen_random_uuid();
  partner uuid:=gen_random_uuid(); company uuid:=gen_random_uuid(); admin_id uuid:=gen_random_uuid();
  job bigint; offer bigint; other_offer bigint; request_id uuid;
  photo text; document_path text:=expert||'/test.pdf';
BEGIN
  INSERT INTO auth.users(id,email,raw_user_meta_data)
    SELECT u,u||'@example.invalid',jsonb_build_object('name','Test '||u)
    FROM unnest(ARRAY[customer,stranger,expert,other_expert,partner,admin_id]) u;
  UPDATE public.profiles SET title='Klima uzmanı',bio='Sentetik uzman profili',service_city='Mersin',
    service_categories=ARRAY['klima'],phone_verified=true WHERE id IN (expert,other_expert);
  INSERT INTO public.admin_users(user_id) VALUES(admin_id);
  INSERT INTO public.partners(id,name,slug) VALUES(company,'Test',company::text);
  INSERT INTO public.partner_members(partner_id,user_id) VALUES(company,partner);

  IF has_function_privilege('authenticated','public.is_blocked(uuid,uuid)','execute')
    OR has_function_privilege('anon','public.profile_cards(uuid[])','execute')
    OR has_function_privilege('anon','public.visible_listings(bigint[])','execute')
    OR has_table_privilege('anon','public.profiles','select')
    OR has_table_privilege('anon','public.listings','select')
    OR has_table_privilege('authenticated','public.profiles','insert')
    OR has_column_privilege('authenticated','public.notifications','actor_id','update')
    OR NOT has_column_privilege('authenticated','public.notifications','read_at','update')
    OR (SELECT count(*) FROM storage.buckets WHERE id IN ('listing-photos','verification-docs') AND NOT public)<>2
    THEN RAISE EXCEPTION 'Guest or authenticated ACL mismatch'; END IF;
  EXECUTE 'SET LOCAL ROLE anon';
  IF NOT EXISTS(SELECT FROM public.preview_matching_experts('klima','Mersin')) THEN RAISE EXCEPTION 'Guest preview'; END IF;
  EXECUTE 'RESET ROLE';

  PERFORM set_config('request.jwt.claim.sub',customer::text,true);
  EXECUTE 'SET LOCAL ROLE authenticated';
  INSERT INTO public.listings(owner,category,problems,area,city,district,neighborhood,note,partner_id)
    VALUES(customer,'klima',ARRAY['Test'],'Private area','Mersin','Mezitli','Private area','Private note',company)
    RETURNING id INTO job;
  photo:=customer||'/'||job||'/test.jpg';
  INSERT INTO storage.objects(bucket_id,name,owner_id) VALUES('listing-photos',photo,customer::text);
  begin
   INSERT INTO public.listing_photos(listing_id,owner,path) VALUES(job,customer,photo);
   raise exception 'Unverified object published';
  exception when insufficient_privilege then null; end;
  reset role;
  perform public.record_photo_check(customer,photo,(select id from storage.objects where name=photo));
  set local role authenticated;
  INSERT INTO public.listing_photos(listing_id,owner,path) VALUES(job,customer,photo);
  if expert_security.photo_action(photo,'unlink') then raise exception 'Removed linked object'; end if;
  INSERT INTO public.account_deletion_requests(user_id,reason) VALUES(customer,'Synthetic') RETURNING id INTO request_id;
  IF NOT EXISTS(SELECT FROM public.profile_cards(ARRAY[expert]) WHERE id=expert AND title IS NOT NULL
    AND phone_verified IS NULL AND account_status IS NULL AND created_at IS NULL)
    THEN RAISE EXCEPTION 'Expert directory projection'; END IF;

  PERFORM set_config('request.jwt.claim.sub',stranger::text,true);
  IF EXISTS(SELECT FROM public.profiles WHERE id<>stranger)
    OR EXISTS(SELECT FROM public.profile_cards(ARRAY[customer]))
    OR EXISTS(SELECT FROM public.visible_listings(ARRAY[job]))
    OR EXISTS(SELECT FROM storage.objects WHERE name=photo)
    OR EXISTS(SELECT FROM public.account_deletion_requests WHERE id=request_id)
    THEN RAISE EXCEPTION 'Unrelated customer'; END IF;

  PERFORM set_config('request.jwt.claim.sub',partner::text,true);
  IF EXISTS(SELECT FROM public.listings WHERE id=job)
    OR NOT EXISTS(SELECT FROM public.my_partner_jobs() WHERE listing_id=job AND neighborhood IS NULL)
    THEN RAISE EXCEPTION 'Partner projection'; END IF;

  PERFORM set_config('request.jwt.claim.sub',expert::text,true);
  IF EXISTS(SELECT FROM public.listings WHERE id=job)
    OR NOT EXISTS(SELECT FROM public.expert_job_pool() WHERE id=job AND city='Mersin' AND note IS NULL
      AND area IS NULL AND neighborhood IS NULL AND partner_id IS NULL)
    OR NOT EXISTS(SELECT FROM public.profile_cards(ARRAY[customer]) WHERE name IS NOT NULL AND bio IS NULL)
    OR NOT EXISTS(SELECT FROM storage.objects WHERE name=photo)
    THEN RAISE EXCEPTION 'Open expert projection'; END IF;
  INSERT INTO storage.objects(bucket_id,name,owner_id) VALUES('verification-docs',document_path,expert::text);
  INSERT INTO public.professional_verifications(user_id,verification_type,document_type,storage_path)
    VALUES(expert,'identity','Test',document_path);
  IF verification_security.can_use_owned_document(document_path,true) THEN RAISE EXCEPTION 'Referenced document'; END IF;
  INSERT INTO public.quotes(listing_id,pro,price,eta) VALUES(job,expert,100,'Test') RETURNING id INTO offer;
  PERFORM set_config('request.jwt.claim.sub',other_expert::text,true);
  INSERT INTO public.quotes(listing_id,pro,price,eta) VALUES(job,other_expert,110,'Test') RETURNING id INTO other_offer;
  IF EXISTS(SELECT FROM storage.objects WHERE name=document_path) OR EXISTS(SELECT FROM public.quotes WHERE id=offer)
    THEN RAISE EXCEPTION 'Cross-expert data'; END IF;

  PERFORM set_config('request.jwt.claim.sub',customer::text,true);
  PERFORM public.send_preselection_message(offer,'Ne zaman?',gen_random_uuid());
  PERFORM public.select_quote(job,offer);
  PERFORM public.send_listing_message(job,'Test',gen_random_uuid());
  PERFORM set_config('request.jwt.claim.sub',other_expert::text,true);
  IF EXISTS(SELECT FROM public.listings WHERE id=job)
    OR NOT EXISTS(SELECT FROM public.visible_listings(ARRAY[job]) WHERE status='chosen' AND note IS NULL AND chosen_quote IS NULL)
    OR EXISTS(SELECT FROM public.messages WHERE listing_id=job)
    OR EXISTS(SELECT FROM storage.objects WHERE name=photo)
    THEN RAISE EXCEPTION 'Unselected expert'; END IF;

  PERFORM set_config('request.jwt.claim.sub',expert::text,true);
  IF NOT EXISTS(SELECT FROM public.visible_listings(ARRAY[job]) WHERE note='Private note' AND chosen_quote=offer)
    OR NOT EXISTS(SELECT FROM public.messages WHERE listing_id=job)
    OR NOT EXISTS(SELECT FROM storage.objects WHERE name=photo)
    THEN RAISE EXCEPTION 'Selected expert'; END IF;
  UPDATE public.notifications SET read_at=now() WHERE listing_id=job;
  IF NOT FOUND THEN RAISE EXCEPTION 'Notification receipt'; END IF;

  PERFORM set_config('request.jwt.claim.sub',customer::text,true);
  INSERT INTO public.user_blocks(blocker_id,blocked_id) VALUES(customer,expert);
  PERFORM set_config('request.jwt.claim.sub',expert::text,true);
  IF EXISTS(SELECT FROM public.visible_listings(ARRAY[job])) OR EXISTS(SELECT FROM public.messages WHERE listing_id=job)
    OR EXISTS(SELECT FROM public.preselection_messages WHERE listing_id=job)
    OR EXISTS(SELECT FROM public.job_agreement_snapshots WHERE listing_id=job)
    OR EXISTS(SELECT FROM public.notifications WHERE listing_id=job)
    OR EXISTS(SELECT FROM storage.objects WHERE name=photo)
    THEN RAISE EXCEPTION 'Blocked expert'; END IF;

  PERFORM set_config('request.jwt.claim.sub',admin_id::text,true);
  IF NOT EXISTS(SELECT FROM public.profiles WHERE id=expert AND phone_verified)
    OR NOT EXISTS(SELECT FROM storage.objects WHERE name=document_path)
    OR EXISTS(SELECT FROM public.listings WHERE id=job)
    THEN RAISE EXCEPTION 'Admin scope'; END IF;
  PERFORM public.admin_set_deletion_request_status(request_id,'processing','Synthetic review');
  PERFORM public.admin_set_account_status(partner,'suspended');
  PERFORM public.admin_set_account_status(expert,'suspended');
  PERFORM set_config('request.jwt.claim.sub',partner::text,true);
  IF EXISTS(SELECT FROM public.my_partner_jobs()) OR EXISTS(SELECT FROM public.my_partner_dashboard())
    OR EXISTS(SELECT FROM public.my_partner_context()) THEN RAISE EXCEPTION 'Suspended partner'; END IF;
  PERFORM set_config('request.jwt.claim.sub',customer::text,true);
  DELETE FROM public.user_blocks WHERE blocker_id=customer AND blocked_id=expert;
  IF NOT EXISTS(SELECT FROM public.account_deletion_requests WHERE id=request_id AND status='processing')
    THEN RAISE EXCEPTION 'Request status'; END IF;
  PERFORM set_config('request.jwt.claim.sub',expert::text,true);
  IF EXISTS(SELECT FROM public.visible_listings(ARRAY[job])) OR EXISTS(SELECT FROM public.expert_authorizations())
    OR EXISTS(SELECT FROM public.messages WHERE listing_id=job)
    OR EXISTS(SELECT FROM storage.objects WHERE name IN (photo,document_path))
    OR NOT EXISTS(SELECT FROM public.profile_cards(ARRAY[expert]) WHERE account_status='suspended')
    THEN RAISE EXCEPTION 'Suspended expert'; END IF;
  EXECUTE 'RESET ROLE';
END $test$;
ROLLBACK;
