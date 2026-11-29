-- CODE AI Institute: initial admissions and student-management schema
-- Apply this migration to a NEW Supabase project using the SQL Editor or Supabase CLI.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'staff' check (role in ('admin','staff','counsellor','accounts','trainer')),
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  duration_months integer,
  fee_amount numeric(12,2),
  description text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text,
  course_id uuid references public.courses(id) on delete set null,
  source text not null default 'website',
  message text,
  status text not null default 'new' check (status in ('new','contacted','demo_booked','interested','follow_up','converted','lost')),
  assigned_to uuid references public.profiles(id) on delete set null,
  consent_to_contact boolean not null default false,
  hubspot_contact_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists leads_phone_idx on public.leads(phone);
create index if not exists leads_status_created_idx on public.leads(status, created_at desc);

create table if not exists public.demo_bookings (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads(id) on delete set null,
  full_name text not null,
  phone text not null,
  email text,
  course_id uuid references public.courses(id) on delete set null,
  scheduled_at timestamptz not null,
  status text not null default 'requested' check (status in ('requested','confirmed','completed','cancelled','no_show')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.batches (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references public.courses(id) on delete set null,
  name text not null,
  start_date date,
  end_date date,
  trainer_id uuid references public.profiles(id) on delete set null,
  schedule text,
  status text not null default 'upcoming' check (status in ('upcoming','active','completed','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads(id) on delete set null,
  student_code text unique,
  full_name text not null,
  phone text not null,
  email text,
  date_of_birth date,
  guardian_name text,
  guardian_phone text,
  address text,
  joined_on date not null default current_date,
  status text not null default 'active' check (status in ('active','paused','completed','withdrawn')),
  created_at timestamptz not null default now()
);

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete restrict,
  batch_id uuid references public.batches(id) on delete set null,
  agreed_fee numeric(12,2) not null default 0,
  discount_amount numeric(12,2) not null default 0,
  enrolled_on date not null default current_date,
  status text not null default 'active' check (status in ('active','completed','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  enrollment_id uuid references public.enrollments(id) on delete set null,
  amount numeric(12,2) not null check (amount > 0),
  payment_method text,
  payment_reference text,
  status text not null default 'pending' check (status in ('pending','paid','failed','refunded')),
  paid_at timestamptz,
  receipt_number text unique,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  batch_id uuid references public.batches(id) on delete set null,
  class_date date not null,
  status text not null check (status in ('present','absent','late','excused')),
  marked_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique(student_id, batch_id, class_date)
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  enrollment_id uuid references public.enrollments(id) on delete set null,
  certificate_number text unique not null,
  issued_on date not null default current_date,
  file_url text,
  status text not null default 'issued' check (status in ('issued','revoked')),
  created_at timestamptz not null default now()
);

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role in ('admin','staff','counsellor','accounts','trainer')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.leads enable row level security;
alter table public.demo_bookings enable row level security;
alter table public.batches enable row level security;
alter table public.students enable row level security;
alter table public.enrollments enable row level security;
alter table public.payments enable row level security;
alter table public.attendance enable row level security;
alter table public.certificates enable row level security;

create policy "profiles_read_self_or_admin" on public.profiles
for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "profiles_admin_manage" on public.profiles
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "published_courses_public_read" on public.courses
for select to anon, authenticated using (is_published or public.is_staff());
create policy "staff_manage_courses" on public.courses
for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "public_submit_leads" on public.leads
for insert to anon, authenticated with check (true);
create policy "staff_manage_leads" on public.leads
for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "public_request_demo" on public.demo_bookings
for insert to anon, authenticated with check (true);
create policy "staff_manage_demo_bookings" on public.demo_bookings
for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "staff_manage_batches" on public.batches
for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff_manage_students" on public.students
for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff_manage_enrollments" on public.enrollments
for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff_manage_payments" on public.payments
for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff_manage_attendance" on public.attendance
for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff_manage_certificates" on public.certificates
for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Never expose the Supabase service-role key in browser code.
