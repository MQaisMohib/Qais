-- Grant schema & table privileges to anon and authenticated roles
-- (Row-Level Security policies still enforce who can read/write which rows)
grant usage on schema public to anon, authenticated;

grant select on public.profiles, public.platform_settings, public.categories, public.poems, public.books, public.likes to anon, authenticated;

grant insert, update, delete on public.profiles, public.poems, public.books, public.book_files, public.likes, public.saves, public.payouts to authenticated;

grant insert on public.newsletter to anon, authenticated;

grant select on public.orders, public.order_items, public.payouts, public.saves, public.book_files, public.audit_log to authenticated;
