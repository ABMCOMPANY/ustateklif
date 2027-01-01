begin;
do $$
begin
 if exists(select from pg_proc where pronamespace='public'::regnamespace and prosecdef
   and has_function_privilege('anon',oid,'execute')
   and oid<>'public.preview_matching_experts(text,text,text)'::regprocedure) then
   raise exception 'Unexpected anonymous privileged function';
 end if;
end $$;
set local role anon;
select count(*) from public.preview_matching_experts('klima','Mersin',null);
rollback;
