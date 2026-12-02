-- ============================================================
-- Qais (قیس) Initial Database Schema, RLS Policies & Storage
-- ============================================================

-- Extensions
create extension if not exists "pgcrypto";

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  full_name text not null,
  full_name_en text,
  role text not null default 'reader' check (role in ('reader', 'poet', 'admin')),
  bio text default '',
  bio_en text default '',
  city text default '',
  avatar_url text,
  is_founder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Helper: check if current user is admin without triggering RLS recursion
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Profiles RLS
create policy "Public can read profiles"
  on public.profiles for select
  using (true);

create policy "Users can update own non-role profile fields"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

create policy "Admins can update any profile"
  on public.profiles for update
  using (public.is_admin());

-- Auto-create profile on signup (only allows reader or poet; never admin)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  base_username text;
begin
  requested_role := coalesce(new.raw_user_meta_data->>'role', 'reader');
  if requested_role not in ('reader', 'poet') then
    requested_role := 'reader';
  end if;

  base_username := lower(regexp_replace(coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)), '[^a-zA-Z0-9]+', '-', 'g'));
  if base_username = '' or base_username = '-' then
    base_username := 'user';
  end if;

  insert into public.profiles (id, username, full_name, full_name_en, role)
  values (
    new.id,
    base_username || '-' || substr(new.id::text, 1, 6),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    requested_role
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. PLATFORM SETTINGS (Configurable Commission)
create table if not exists public.platform_settings (
  id int primary key default 1 check (id = 1),
  commission_percent numeric(5,2) not null default 10.00 check (commission_percent >= 0 and commission_percent <= 50),
  shipping_fee_pkr int not null default 200 check (shipping_fee_pkr >= 0),
  min_payout_pkr int not null default 1000 check (min_payout_pkr >= 100),
  updated_at timestamptz not null default now()
);

alter table public.platform_settings enable row level security;

create policy "Anyone can read platform settings"
  on public.platform_settings for select
  using (true);

create policy "Admins can update platform settings"
  on public.platform_settings for update
  using (public.is_admin());

insert into public.platform_settings (id, commission_percent, shipping_fee_pkr, min_payout_pkr)
values (1, 10.00, 200, 1000)
on conflict (id) do nothing;

-- 3. CATEGORIES
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ur text not null,
  name_en text not null
);

alter table public.categories enable row level security;

create policy "Anyone can read categories"
  on public.categories for select
  using (true);

create policy "Admins manage categories"
  on public.categories for all
  using (public.is_admin());

insert into public.categories (slug, name_ur, name_en) values
  ('ghazal', 'غزل', 'Ghazal'),
  ('nazm', 'نظم', 'Nazm'),
  ('rubai', 'رباعی', 'Rubai'),
  ('sher', 'شعر', 'Sher')
on conflict (slug) do nothing;

-- 4. BOOKS
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  subtitle text,
  description text not null,
  price_pkr int not null check (price_pkr > 0),
  stock int not null default 0 check (stock >= 0),
  pages int not null default 100 check (pages > 0),
  binding text not null default 'مجلد',
  cover_color text not null default '#752E40',
  cover_path text,
  category_slug text not null default 'ghazal',
  edition text not null default 'پہلا ایڈیشن',
  delivery_note text not null default 'پاکستان بھر میں ترسیل: ۳–۵ کاروباری دن',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  is_featured boolean not null default false,
  is_owner_book boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.books enable row level security;

create policy "Public reads approved books; owners & admins read all own/all"
  on public.books for select
  using (status = 'approved' or seller_id = auth.uid() or public.is_admin());

create policy "Poets and admins can insert books"
  on public.books for insert
  with check (
    seller_id = auth.uid()
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('poet', 'admin')
    )
    and status = 'pending'
    and is_featured = false
  );

create policy "Sellers can update own unapproved books; admins update any"
  on public.books for update
  using (seller_id = auth.uid() or public.is_admin());

-- 5. BOOK FILES
create table if not exists public.book_files (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  storage_path text not null,
  file_type text not null check (file_type in ('cover', 'ebook', 'sample')),
  created_at timestamptz not null default now()
);

alter table public.book_files enable row level security;

create policy "Owners and admins manage book files"
  on public.book_files for all
  using (owner_id = auth.uid() or public.is_admin());

-- 6. POEMS
create table if not exists public.poems (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  author_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  book_id uuid references public.books(id) on delete set null,
  title text not null,
  excerpt text not null,
  body text not null,
  tags text[] not null default '{}',
  reading_minutes int not null default 2 check (reading_minutes > 0),
  status text not null default 'draft' check (status in ('draft', 'submitted', 'approved', 'rejected', 'published')),
  is_featured boolean not null default false,
  is_daily boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.poems enable row level security;

create policy "Public reads published poems; authors read own; admins read all"
  on public.poems for select
  using (status = 'published' or author_id = auth.uid() or public.is_admin());

create policy "Poets and admins can create poems (non-published unless admin)"
  on public.poems for insert
  with check (
    author_id = auth.uid()
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('poet', 'admin')
    )
    and (status in ('draft', 'submitted') or public.is_admin())
  );

create policy "Authors can update own draft/submitted/rejected poems; admins update any"
  on public.poems for update
  using (
    (author_id = auth.uid() and status in ('draft', 'submitted', 'rejected'))
    or public.is_admin()
  );

create policy "Authors can delete own drafts; admins delete any"
  on public.poems for delete
  using (
    (author_id = auth.uid() and status = 'draft')
    or public.is_admin()
  );

-- 7. ORDERS & ORDER ITEMS
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  buyer_id uuid references public.profiles(id) on delete set null,
  buyer_name text not null,
  buyer_email text not null,
  buyer_phone text not null,
  shipping_address text not null,
  city text not null,
  postal_code text not null,
  payment_method text not null check (payment_method in ('cod', 'jazzcash', 'easypaisa', 'bank_transfer')),
  transaction_id text,
  proof_path text,
  subtotal_pkr int not null check (subtotal_pkr >= 0),
  shipping_pkr int not null check (shipping_pkr >= 0),
  total_pkr int not null check (total_pkr >= 0),
  status text not null default 'pending' check (status in ('pending', 'payment_review', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

create policy "Buyers read own orders; admins read all"
  on public.orders for select
  using (buyer_id = auth.uid() or public.is_admin());

create policy "Admins update orders"
  on public.orders for update
  using (public.is_admin());

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete restrict,
  seller_id uuid not null references public.profiles(id) on delete restrict,
  quantity int not null check (quantity > 0),
  unit_price_pkr int not null check (unit_price_pkr > 0),
  commission_rate numeric(5,2) not null,
  poet_earning_pkr int not null check (poet_earning_pkr >= 0)
);

alter table public.order_items enable row level security;

create policy "Buyers, sellers of item, and admins read order_items"
  on public.order_items for select
  using (
    seller_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.orders o
      where o.id = order_id and o.buyer_id = auth.uid()
    )
  );

-- 8. PAYOUTS
create table if not exists public.payouts (
  id uuid primary key default gen_random_uuid(),
  poet_id uuid not null references public.profiles(id) on delete cascade,
  amount_pkr int not null check (amount_pkr > 0),
  account_details text not null,
  status text not null default 'requested' check (status in ('requested', 'paid', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.payouts enable row level security;

create policy "Poets read own payouts; admins read all"
  on public.payouts for select
  using (poet_id = auth.uid() or public.is_admin());

create policy "Admins update payouts"
  on public.payouts for update
  using (public.is_admin());

-- 9. LIKES & SAVES
create table if not exists public.likes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  poem_id uuid not null references public.poems(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, poem_id)
);

alter table public.likes enable row level security;

create policy "Anyone can read likes"
  on public.likes for select
  using (true);

create policy "Authenticated users manage own likes"
  on public.likes for insert
  with check (user_id = auth.uid());

create policy "Authenticated users delete own likes"
  on public.likes for delete
  using (user_id = auth.uid());

create table if not exists public.saves (
  user_id uuid not null references public.profiles(id) on delete cascade,
  poem_id uuid not null references public.poems(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, poem_id)
);

alter table public.saves enable row level security;

create policy "Users read own saves"
  on public.saves for select
  using (user_id = auth.uid());

create policy "Users insert own saves"
  on public.saves for insert
  with check (user_id = auth.uid());

create policy "Users delete own saves"
  on public.saves for delete
  using (user_id = auth.uid());

-- 10. NEWSLETTER
create table if not exists public.newsletter (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz not null default now()
);

alter table public.newsletter enable row level security;

create policy "Anyone can subscribe to newsletter"
  on public.newsletter for insert
  with check (true);

create policy "Admins read newsletter subscribers"
  on public.newsletter for select
  using (public.is_admin());

-- 11. AUDIT LOG
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_name text not null,
  action text not null,
  target_table text not null,
  target_id text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.audit_log enable row level security;

create policy "Admins read audit log"
  on public.audit_log for select
  using (public.is_admin());

-- 12. PRIVATE STORAGE BUCKETS (5MB limit, safe MIME types)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('book-covers', 'book-covers', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('book-files', 'book-files', false, 20971520, array['application/pdf']),
  ('payment-proofs', 'payment-proofs', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Authenticated users upload to their own folder in book-covers"
  on storage.objects for insert
  with check (
    bucket_id = 'book-covers'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Authenticated users upload payment proofs to their own folder"
  on storage.objects for insert
  with check (
    bucket_id = 'payment-proofs'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Admins can read all private storage objects"
  on storage.objects for select
  using (public.is_admin());
