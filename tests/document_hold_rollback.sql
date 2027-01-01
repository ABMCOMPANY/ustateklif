begin;
select set_config('request.jwt.claim.sub','994f3165-3682-47a5-86a4-85cda75353b7',true);
set local role authenticated;
do $$
begin
  begin
    insert into storage.objects(bucket_id,name,owner_id)
      values('verification-docs',auth.uid()::text||'/example.pdf',auth.uid()::text);
    raise exception 'Private upload was not paused';
  exception when insufficient_privilege then null; end;
end $$;
rollback;
