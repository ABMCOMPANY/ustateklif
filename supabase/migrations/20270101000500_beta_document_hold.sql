begin;
-- Retain read/review and owner cleanup for existing documents. Reopen only
-- through a reviewed migration when the protected intake service is ready.
create policy beta_document_hold on storage.objects as restrictive
 for insert to authenticated,anon with check (bucket_id <> 'verification-docs');
create policy beta_document_metadata_hold on public.professional_verifications as restrictive
 for insert to authenticated,anon with check (false);
commit;
