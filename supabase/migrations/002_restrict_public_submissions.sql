-- Restrict anonymous website submissions to safe, user-provided fields only.
revoke insert on public.leads from anon;
grant insert (full_name, phone, email, course_id, source, message, consent_to_contact)
on public.leads to anon;

revoke insert on public.demo_bookings from anon;
grant insert (full_name, phone, email, course_id, scheduled_at)
on public.demo_bookings to anon;
