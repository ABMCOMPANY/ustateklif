begin;
alter table public.support_requests
  add column appointment_listing_id bigint,
  add column appointment_revision bigint,
  add column appointment_issue text,
  add constraint support_appointment_context check (
    (appointment_listing_id is null and appointment_revision is null and appointment_issue is null)
    or (appointment_listing_id is not null and appointment_revision is not null
        and appointment_issue is not null and appointment_issue in ('cancel','reschedule','no_show','dispute'))
  );
grant insert (appointment_listing_id,appointment_revision,appointment_issue)
  on public.support_requests to authenticated;
create unique index one_active_appointment_issue on public.support_requests
  (user_id,appointment_listing_id,appointment_revision,appointment_issue)
  where appointment_listing_id is not null and status in ('open','in_progress');

-- Intake only. Never mutate the job, settlement or appointment.
alter policy support_requests_insert_own on public.support_requests with check (
  user_id=(select auth.uid()) and status='open' and public.is_active_user()
  and admin_response is null and resolved_at is null
  and (appointment_listing_id is null or exists (
    select from public.listing_appointments a
    where a.listing_id=appointment_listing_id and a.status='confirmed'
      and a.revision=appointment_revision and public.can_message_listing(a.listing_id)
  ))
);
notify pgrst,'reload schema';
commit;
