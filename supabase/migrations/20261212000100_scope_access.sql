BEGIN;

-- Only internal policy helpers and existing definer RPCs need the pair lookup.
REVOKE EXECUTE ON FUNCTION public.is_blocked(uuid,uuid) FROM PUBLIC, anon, authenticated;

CREATE FUNCTION expert_security.can_interact_with(other_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT public.is_active_user() AND EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id=other_id AND p.account_status='active'
  ) AND NOT public.is_blocked(auth.uid(),other_id);
$$;

CREATE FUNCTION expert_security.can_read_quote(job_id bigint, expert_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.listings l WHERE l.id=job_id AND (
      (l.owner=auth.uid() AND expert_security.can_interact_with(expert_id))
      OR (expert_id=auth.uid() AND expert_security.can_interact_with(l.owner))
    )
  );
$$;

ALTER POLICY "teklif okuma" ON public.quotes USING (expert_security.can_read_quote(listing_id,pro));

CREATE OR REPLACE FUNCTION public.can_message_listing(p_listing_id bigint)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.listings l JOIN public.quotes q ON q.id=l.chosen_quote AND q.listing_id=l.id
    WHERE l.id=p_listing_id AND l.status IN ('chosen','done')
      AND expert_security.can_read_quote(l.id,q.pro)
  );
$$;
ALTER POLICY "mesaj okuma" ON public.messages USING (public.can_message_listing(listing_id));
ALTER POLICY "preselection parties read" ON public.preselection_messages USING (
  (customer_id=(SELECT auth.uid()) AND expert_security.can_interact_with(professional_id))
  OR (professional_id=(SELECT auth.uid()) AND expert_security.can_interact_with(customer_id))
);

-- An actor or job id cannot be rewritten to change which notifications pass RLS.
REVOKE UPDATE ON public.notifications FROM authenticated;
GRANT UPDATE(read_at) ON public.notifications TO authenticated;
CREATE POLICY notification_actor_access ON public.notifications AS RESTRICTIVE FOR SELECT TO authenticated
  USING ((SELECT public.is_active_user()) AND (actor_id IS NULL OR expert_security.can_interact_with(actor_id)));

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT public.is_active_user() AND EXISTS (SELECT 1 FROM public.admin_users WHERE user_id=auth.uid());
$$;

-- Sign-up uses handle_new_user(). A client cannot insert a profile with badge/status fields.
REVOKE INSERT ON public.profiles FROM authenticated;
ALTER POLICY "profil okuma" ON public.profiles USING (id=(SELECT auth.uid()) OR (SELECT public.is_admin()));

-- A raw listing is for the owner or selected party. Partner reports use my_partner_jobs().
CREATE OR REPLACE FUNCTION expert_security.can_read_listing(p_listing bigint)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT public.can_message_listing(p_listing) OR (public.is_active_user() AND EXISTS (
    SELECT 1 FROM public.listings l WHERE l.id=p_listing AND l.owner=auth.uid()
  ));
$$;
ALTER POLICY "ilan okuma" ON public.listings USING (
  ((SELECT public.is_active_user()) AND owner=(SELECT auth.uid())) OR public.can_message_listing(id)
);

-- Keep open discovery and losing-quote status, without exposing free-form notes, detailed
-- location, the winner, or partner references. New columns default to NULL in summaries.
CREATE FUNCTION public.visible_listings(p_ids bigint[])
RETURNS SETOF public.listings LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT CASE WHEN expert_security.can_read_listing(l.id) THEN l
    ELSE jsonb_populate_record(NULL::public.listings, jsonb_build_object(
      'id',l.id,'owner',l.owner,'category',l.category,'problems',l.problems,
      'city',l.city,'district',l.district,'when_text',l.when_text,'status',l.status,'created_at',l.created_at
    )) END
  FROM public.listings l
  WHERE (p_ids IS NULL OR l.id=ANY(p_ids))
    AND (
      (l.status='open' AND expert_security.can_quote_listing(l.id) AND expert_security.can_interact_with(l.owner))
      OR (p_ids IS NOT NULL AND (expert_security.can_read_listing(l.id) OR (
        expert_security.can_interact_with(l.owner) AND EXISTS (
          SELECT 1 FROM public.quotes q WHERE q.listing_id=l.id AND q.pro=auth.uid()
        )
      )))
    )
  ORDER BY l.created_at DESC LIMIT CASE WHEN p_ids IS NULL THEN 100 END;
$$;

CREATE OR REPLACE FUNCTION public.expert_job_pool()
RETURNS SETOF public.listings LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT * FROM public.visible_listings(NULL);
$$;

-- Match the documented open-job photo rule, but never keep access solely because
-- the viewer once quoted. Require published metadata for non-owner storage reads.
CREATE OR REPLACE FUNCTION public.can_view_listing_photo(p_listing_id bigint)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT expert_security.can_read_listing(p_listing_id) OR EXISTS (
    SELECT 1 FROM public.listings l WHERE l.id=p_listing_id AND l.status='open'
      AND expert_security.can_quote_listing(l.id) AND expert_security.can_interact_with(l.owner)
  );
$$;
ALTER POLICY "ilan fotograflari oku" ON storage.objects USING (
  bucket_id='listing-photos' AND (SELECT public.is_active_user()) AND (
    (storage.foldername(name))[1]=(SELECT auth.uid()::text)
    OR EXISTS (
      SELECT 1 FROM public.listing_photos ph WHERE ph.path=objects.name
        AND ph.owner::text=(storage.foldername(objects.name))[1]
        AND ph.listing_id::text=(storage.foldername(objects.name))[2]
    )
  )
);

CREATE OR REPLACE FUNCTION expert_security.authorizations()
RETURNS TABLE(user_id uuid,categories text[]) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT p.id,p.service_categories FROM public.profiles p
  WHERE expert_security.profile_is_complete(p) AND p.id<>auth.uid()
    AND expert_security.can_interact_with(p.id);
$$;

-- Explicit projections keep moderation metadata and phone verification private.
CREATE FUNCTION public.profile_cards(p_ids uuid[])
RETURNS SETOF public.profiles LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT CASE
    WHEN p.id=auth.uid() THEN p
    WHEN expert_security.profile_is_complete(p) THEN jsonb_populate_record(NULL::public.profiles,
      jsonb_build_object('id',p.id,'name',p.name,'title',p.title,'bio',p.bio,'services',p.services,
        'service_categories',p.service_categories,'expert_status',p.expert_status,'service_areas',p.service_areas,
        'service_city',p.service_city,'service_districts',p.service_districts,'identity_verified',p.identity_verified,
        'vocational_verified',p.vocational_verified,'business_verified',p.business_verified))
    ELSE jsonb_populate_record(NULL::public.profiles,
      jsonb_build_object('id',p.id,'name',p.name,'identity_verified',p.identity_verified))
    END
  FROM public.profiles p WHERE p.id=ANY(p_ids) AND (
    p.id=auth.uid() OR (expert_security.can_interact_with(p.id) AND (
      expert_security.profile_is_complete(p)
      OR EXISTS (SELECT 1 FROM public.listings l WHERE l.owner=p.id
        AND (expert_security.can_quote_listing(l.id) OR public.can_message_listing(l.id)
          OR EXISTS (SELECT 1 FROM public.quotes q WHERE q.listing_id=l.id AND q.pro=auth.uid())))
      OR EXISTS (SELECT 1 FROM public.quotes q JOIN public.listings l ON l.id=q.listing_id
        WHERE l.owner=auth.uid() AND q.pro=p.id)
    ))
  );
$$;

REVOKE ALL ON FUNCTION expert_security.can_interact_with(uuid),expert_security.can_read_quote(bigint,uuid),
  public.visible_listings(bigint[]),public.profile_cards(uuid[]) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION expert_security.can_interact_with(uuid),expert_security.can_read_quote(bigint,uuid),
  public.visible_listings(bigint[]),public.profile_cards(uuid[]) TO authenticated;

-- Suspend new access without deleting historical agreements or changing the
-- verification orphan-cleanup predicate.
CREATE POLICY snapshot_contact ON public.job_agreement_snapshots AS RESTRICTIVE FOR SELECT TO authenticated
  USING (public.can_message_listing(listing_id));
CREATE POLICY appointment_contact ON public.listing_appointments AS RESTRICTIVE FOR SELECT TO authenticated
  USING (public.can_message_listing(listing_id));
CREATE POLICY workflow_contact ON public.listing_workflows AS RESTRICTIVE FOR SELECT TO authenticated
  USING (public.can_message_listing(listing_id));
CREATE POLICY review_contact ON public.job_reviews AS RESTRICTIVE FOR SELECT TO authenticated
  USING (public.can_message_listing(listing_id));
CREATE POLICY verification_active ON public.professional_verifications AS RESTRICTIVE TO authenticated
  USING ((SELECT public.is_active_user())) WITH CHECK ((SELECT public.is_active_user()));
CREATE POLICY private_upload_active ON storage.objects AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (bucket_id NOT IN ('verification-docs','listing-photos') OR (SELECT public.is_active_user()));
ALTER POLICY verification_docs_read_own_or_admin ON storage.objects USING (
  bucket_id='verification-docs' AND (SELECT public.is_active_user())
  AND ((storage.foldername(name))[1]=(SELECT auth.uid()::text) OR (SELECT public.is_admin()))
);

-- Keep the existing guest projection and exclude blocked results before ranking.
CREATE OR REPLACE FUNCTION public.preview_matching_experts(
  p_category text,
  p_city text,
  p_district text DEFAULT NULL
)
RETURNS TABLE(
  name text,
  title text,
  service_city text,
  rating numeric,
  jobs integer,
  identity_verified boolean,
  vocational_verified boolean,
  business_verified boolean,
  nearby boolean,
  total_count bigint,
  nearby_count bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  WITH matched AS (
    SELECT
      p.name,
      p.title,
      p.service_city,
      s.rating,
      coalesce(s.jobs, 0)::integer AS jobs,
      coalesce(p.identity_verified, false) AS identity_verified,
      coalesce(p.vocational_verified, false) AS vocational_verified,
      coalesce(p.business_verified, false) AS business_verified,
      coalesce(nullif(trim(p_district), ''), '') <> ''
        AND EXISTS (
          SELECT 1
          FROM unnest(coalesce(p.service_districts, '{}'::text[])) AS d
          WHERE lower(trim(d)) = lower(trim(p_district))
        ) AS nearby
    FROM public.profiles AS p
    LEFT JOIN public.pro_stats AS s ON s.pro_id = p.id
    WHERE p_category = ANY (ARRAY[
      'boya','tesisat','elektrik','mobilya','fayans','klima','beyaz','kombi',
      'elektronik','lastik','oto','temizlik','nakliyat','bahce','ozelders',
      'guzellik','kucukisler','evcilhayvan','diger'
    ]::text[])
      AND length(trim(coalesce(p_city, ''))) > 0
      AND expert_security.category_error(p.id, p_category) IS NULL
      AND (auth.uid() IS NULL OR expert_security.can_interact_with(p.id))
      AND lower(trim(p.service_city)) = lower(trim(p_city))
  ), ranked AS (
    SELECT
      matched.*,
      count(*) OVER () AS total_count,
      count(*) FILTER (WHERE nearby) OVER () AS nearby_count
    FROM matched
  )
  SELECT
    ranked.name,
    ranked.title,
    ranked.service_city,
    ranked.rating,
    ranked.jobs,
    ranked.identity_verified,
    ranked.vocational_verified,
    ranked.business_verified,
    ranked.nearby,
    ranked.total_count,
    ranked.nearby_count
  FROM ranked
  ORDER BY ranked.nearby DESC, ranked.rating DESC NULLS LAST, ranked.jobs DESC, ranked.name
  LIMIT 12;
$$;

-- Match active partner membership against the current account on every read.
create or replace function public.my_partner_context()
returns table(
  partner_id uuid,
  partner_name text,
  partner_slug text,
  member_role text,
  commission_percent numeric,
  promo_share_percent numeric
)
language sql
security definer
set search_path=''
as $$
  select p.id,p.name,p.slug,m.role,p.commission_percent,p.promo_share_percent
  from public.partner_members m
  join public.partners p on p.id=m.partner_id
  where public.is_active_user() and m.user_id=auth.uid()
    and m.status='active'
    and p.status='active'
  order by case m.role when 'owner' then 1 when 'manager' then 2 else 3 end, p.name
  limit 1;
$$;

create or replace function public.my_partner_jobs()
returns table (
  listing_id bigint, category text, problems text[], city text, district text,
  neighborhood text, when_text text, status text, external_order_ref text,
  created_at timestamptz, chosen_price integer, discount_amount numeric
)
language sql security definer set search_path = ''
as $$
  with mine as (
    select p.id, p.service_categories
    from public.partner_members m
    join public.partners p on p.id=m.partner_id
    where public.is_active_user() and m.user_id=auth.uid() and m.status='active' and p.status='active'
    order by case m.role when 'owner' then 1 when 'manager' then 2 else 3 end, p.name
    limit 1
  )
  select l.id,l.category,l.problems,l.city,l.district,null::text,l.when_text,l.status,
         l.external_order_ref,l.created_at,q.price,coalesce(pc.discount_amount,0)
  from public.listings l
  join mine m on m.id=l.partner_id
             and (m.service_categories is null or l.category=any(m.service_categories))
  left join public.quotes q on q.id=l.chosen_quote
  left join public.listing_payment_choices pc on pc.listing_id=l.id
  order by l.created_at desc
  limit 100;
$$;

create or replace function public.my_partner_dashboard()
returns table (
  partner_id uuid, partner_name text, listings bigint, open_listings bigint,
  chosen bigint, done bigint, gross_volume numeric, discount_total numeric,
  commission_estimate numeric, partner_promo_contribution numeric
)
language sql security definer set search_path = ''
as $$
  with mine as (
    select p.id,p.name,p.service_categories,p.commission_percent,p.promo_share_percent
    from public.partner_members m
    join public.partners p on p.id=m.partner_id
    where public.is_active_user() and m.user_id=auth.uid() and m.status='active' and p.status='active'
    order by case m.role when 'owner' then 1 when 'manager' then 2 else 3 end, p.name
    limit 1
  )
  select m.id,m.name,
    count(l.id)::bigint,
    count(*) filter (where l.status='open')::bigint,
    count(*) filter (where l.status in ('chosen','done'))::bigint,
    count(*) filter (where l.status='done')::bigint,
    coalesce(sum(case when l.status in ('chosen','done') then q.price else 0 end),0)::numeric,
    coalesce(sum(case when l.status in ('chosen','done') then coalesce(pc.discount_amount,0) else 0 end),0)::numeric,
    coalesce(sum(case when l.status in ('chosen','done')
      then greatest(q.price-coalesce(pc.discount_amount,0),0)*m.commission_percent/100.0 else 0 end),0)::numeric,
    coalesce(sum(case when l.status in ('chosen','done')
      then coalesce(pc.discount_amount,0)*m.promo_share_percent/100.0 else 0 end),0)::numeric
  from mine m
  left join public.listings l on l.partner_id=m.id
    and (m.service_categories is null or l.category=any(m.service_categories))
  left join public.quotes q on q.id=l.chosen_quote
  left join public.listing_payment_choices pc on pc.listing_id=l.id
  group by m.id,m.name,m.commission_percent,m.promo_share_percent;
$$;

NOTIFY pgrst, 'reload schema';
COMMIT;
