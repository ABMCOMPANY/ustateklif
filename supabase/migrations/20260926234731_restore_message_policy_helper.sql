-- Restore the legacy v13 helper before the performance migration creates its RLS policies.
-- This new prerequisite leaves previously applied migration files intact.
-- A database with a later policy must never be downgraded by a late backfill.
do $bootstrap$
begin
  if to_regprocedure('public.can_message_listing(bigint)') is not null then
    return;
  end if;
create function public.can_message_listing(p_listing_id bigint)
returns boolean
language sql
security definer
stable
set search_path=public
as $$
  select exists (
    select 1
    from public.listings l
    join public.quotes q on q.id=l.chosen_quote and q.listing_id=l.id
    where l.id=p_listing_id
      and l.status in ('chosen','done')
      and (
        (l.owner=auth.uid() and not public.is_blocked(auth.uid(),q.pro))
        or
        (q.pro=auth.uid() and not public.is_blocked(auth.uid(),l.owner))
      )
  );
$$;

revoke all on function public.can_message_listing(bigint) from public;
grant execute on function public.can_message_listing(bigint) to authenticated;
end $bootstrap$;
