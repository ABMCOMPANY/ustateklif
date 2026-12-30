BEGIN;

CREATE SCHEMA IF NOT EXISTS verification_security;
REVOKE ALL ON SCHEMA verification_security FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA verification_security TO authenticated;

CREATE FUNCTION verification_security.can_use_owned_document(p_path text, p_orphan_only boolean)
RETURNS boolean
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  owner_uid text := auth.uid()::text;
BEGIN
  IF owner_uid IS NULL OR (storage.foldername(p_path))[1] IS DISTINCT FROM owner_uid THEN
    RETURN false;
  END IF;

  -- Serialize metadata creation and Storage API cleanup for this object. In READ COMMITTED,
  -- the VOLATILE function sees the competing transaction's result after acquiring the lock.
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('verification-docs/' || p_path, 0));

  IF NOT EXISTS (
    SELECT 1 FROM storage.objects o
    WHERE o.bucket_id = 'verification-docs' AND o.name = p_path AND o.owner_id = owner_uid
  ) THEN
    RETURN false;
  END IF;

  -- Look past the caller's metadata RLS; a reference in any state protects the object.
  RETURN NOT p_orphan_only OR NOT EXISTS (
    SELECT 1 FROM public.professional_verifications v WHERE v.storage_path = p_path
  );
END;
$$;
REVOKE ALL ON FUNCTION verification_security.can_use_owned_document(text, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION verification_security.can_use_owned_document(text, boolean) TO authenticated;

ALTER POLICY professional_verifications_insert_own_pending ON public.professional_verifications
WITH CHECK (
  user_id = (SELECT auth.uid())
  AND status = 'pending'
  AND reviewed_at IS NULL
  AND reviewed_by IS NULL
  AND verification_security.can_use_owned_document(storage_path, false)
);

DROP POLICY IF EXISTS verification_docs_delete_own_pending ON storage.objects;
CREATE POLICY verification_docs_delete_own_orphan ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id = 'verification-docs'
  AND owner_id = (SELECT auth.uid()::text)
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  AND verification_security.can_use_owned_document(name, true)
);

COMMIT;
