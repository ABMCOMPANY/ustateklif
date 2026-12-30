begin;

alter policy "ilan silme" on public.listings
using (
  owner = (select auth.uid())
  and public.is_active_user()
  and status = 'open'
  and chosen_quote is null
);

-- RLS does not run for a foreign-key cascade. Older selected jobs may not
-- have a workflow or an agreement snapshot yet.
create function public.prevent_committed_listing_delete()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status <> 'open' or old.chosen_quote is not null then
    raise exception 'Yalnızca uzman seçilmemiş açık ilanlar silinebilir'
      using errcode = '23503';
  end if;
  return old;
end;
$$;

revoke execute on function public.prevent_committed_listing_delete() from public, anon, authenticated;

create trigger prevent_committed_listing_delete
before delete on public.listings
for each row execute function public.prevent_committed_listing_delete();

-- The provider profile can cascade to a legacy selected quote even when
-- the customer's listing is untouched. Match the quote's own listing.
create function public.prevent_selected_quote_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.listings
    where id = old.listing_id and chosen_quote = old.id
  ) then
    raise exception 'Seçilmiş teklif silinemez' using errcode = '23503';
  end if;
  return old;
end;
$$;

revoke execute on function public.prevent_selected_quote_delete() from public, anon, authenticated;

create trigger prevent_selected_quote_delete
before delete on public.quotes
for each row execute function public.prevent_selected_quote_delete();

-- A parent listing delete already cascades to quote_counts. A deleted
-- child quote must not try to recreate the count for an absent parent.
create or replace function public.sync_quote_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_listing_id bigint := coalesce(new.listing_id, old.listing_id);
begin
  if tg_op = 'DELETE' and not exists (
    select 1 from public.listings where id = v_listing_id
  ) then
    return old;
  end if;

  insert into public.quote_counts(listing_id, n)
  select v_listing_id, count(*)::integer
  from public.quotes
  where listing_id = v_listing_id
  on conflict (listing_id) do update set n = excluded.n;
  return coalesce(new, old);
end;
$$;

-- Keep the independent evidence paths intact when a listing, quote,
-- profile, auth account or payment transaction is removed.
alter table public.listing_workflows
  drop constraint listing_workflows_listing_id_fkey,
  drop constraint listing_workflows_customer_id_fkey,
  drop constraint listing_workflows_professional_id_fkey,
  add constraint listing_workflows_listing_id_fkey
    foreign key (listing_id) references public.listings(id) on delete restrict,
  add constraint listing_workflows_customer_id_fkey
    foreign key (customer_id) references public.profiles(id) on delete restrict,
  add constraint listing_workflows_professional_id_fkey
    foreign key (professional_id) references public.profiles(id) on delete restrict;

alter table public.job_agreement_snapshots
  drop constraint job_agreement_snapshots_listing_id_fkey,
  drop constraint job_agreement_snapshots_quote_id_fkey,
  drop constraint job_agreement_snapshots_customer_id_fkey,
  drop constraint job_agreement_snapshots_professional_id_fkey,
  add constraint job_agreement_snapshots_listing_id_fkey
    foreign key (listing_id) references public.listings(id) on delete restrict,
  add constraint job_agreement_snapshots_quote_id_fkey
    foreign key (quote_id) references public.quotes(id) on delete restrict,
  add constraint job_agreement_snapshots_customer_id_fkey
    foreign key (customer_id) references public.profiles(id) on delete restrict,
  add constraint job_agreement_snapshots_professional_id_fkey
    foreign key (professional_id) references public.profiles(id) on delete restrict;

alter table public.job_reviews
  drop constraint job_reviews_listing_id_fkey,
  drop constraint job_reviews_customer_id_fkey,
  drop constraint job_reviews_professional_id_fkey,
  add constraint job_reviews_listing_id_fkey
    foreign key (listing_id) references public.listings(id) on delete restrict,
  add constraint job_reviews_customer_id_fkey
    foreign key (customer_id) references public.profiles(id) on delete restrict,
  add constraint job_reviews_professional_id_fkey
    foreign key (professional_id) references public.profiles(id) on delete restrict;

alter table public.listing_payment_choices
  drop constraint listing_payment_choices_listing_id_fkey,
  drop constraint listing_payment_choices_customer_id_fkey,
  add constraint listing_payment_choices_listing_id_fkey
    foreign key (listing_id) references public.listings(id) on delete restrict,
  add constraint listing_payment_choices_customer_id_fkey
    foreign key (customer_id) references auth.users(id) on delete restrict;

alter table public.payment_transactions
  drop constraint payment_transactions_listing_id_fkey,
  add constraint payment_transactions_listing_id_fkey
    foreign key (listing_id) references public.listings(id) on delete restrict;

alter table public.payment_events
  drop constraint payment_events_payment_id_fkey,
  add constraint payment_events_payment_id_fkey
    foreign key (payment_id) references public.payment_transactions(id) on delete restrict;

alter table public.payment_attempts
  drop constraint payment_attempts_payment_id_fkey,
  add constraint payment_attempts_payment_id_fkey
    foreign key (payment_id) references public.payment_transactions(id) on delete restrict;

alter table public.promo_redemptions
  drop constraint promo_redemptions_listing_id_fkey,
  drop constraint promo_redemptions_quote_id_fkey,
  drop constraint promo_redemptions_user_id_fkey,
  add constraint promo_redemptions_listing_id_fkey
    foreign key (listing_id) references public.listings(id) on delete restrict,
  add constraint promo_redemptions_quote_id_fkey
    foreign key (quote_id) references public.quotes(id) on delete restrict,
  add constraint promo_redemptions_user_id_fkey
    foreign key (user_id) references auth.users(id) on delete restrict;

commit;
