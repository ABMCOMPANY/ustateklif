-- Read-only staging inventory. Export the single JSON value, never user rows.
select json_build_object(
 'versions',(select json_agg(version order by version) from supabase_migrations.schema_migrations),
 'message_scope',case when to_regprocedure('public.can_message_listing(bigint)') is null then 'missing'
 when pg_get_functiondef(to_regprocedure('public.can_message_listing(bigint)')) like '%expert_security.can_read_quote%' then 'scoped'
 else 'legacy' end,
 'rls_disabled',(select count(*) from pg_class where relnamespace='public'::regnamespace and relkind='r' and not relrowsecurity),
 'private_buckets',(select count(*) from storage.buckets where id in ('verification-docs','listing-photos') and not public)
) as inventory;
