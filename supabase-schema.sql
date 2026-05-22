create table if not exists public.quotations (
  id uuid primary key default gen_random_uuid(),
  quotation_number text unique not null,
  client_name text not null,
  quotation_date date not null,
  title text,
  package_name text,
  service text,
  package_price numeric default 0,
  yearly_renewal numeric default 0,
  valid_days int default 30,
  includes text,
  advance_amount numeric default 0,
  balance_amount numeric default 0,
  balance_paid boolean default false,
  creator text,
  service_type text default 'web_dev',
  social_media_price numeric default 0,
  social_media_duration int default 1,
  usd_rate numeric default 300,
  show_usd boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text unique not null,
  quotation_number text references public.quotations(quotation_number),
  invoice_date date not null,
  client_name text,
  service text,
  total_amount numeric default 0,
  advance_paid numeric default 0,
  balance_paid_amount numeric default 0,
  created_at timestamptz default now()
);

create table if not exists public.agreements (
  id uuid primary key default gen_random_uuid(),
  quotation_number text unique references public.quotations(quotation_number),
  agreement_date date not null,
  client_name text,
  company_name text,
  address text,
  contact_no text,
  service_name text,
  total_project_value numeric default 0,
  advance_payment numeric default 0,
  balance_payment numeric default 0,
  renewal_date date generated always as (agreement_date + interval '1 year') stored,
  created_at timestamptz default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  quotation_number text unique references public.quotations(quotation_number),
  client_name text,
  service text,
  project_value numeric default 0,
  status text default 'Ongoing',
  started_at date default current_date,
  finished_at date,
  created_at timestamptz default now()
);

-- Simple testing policies for a private admin tool.
-- For production, use Supabase Auth and replace these with authenticated-only policies.
alter table public.quotations enable row level security;
alter table public.invoices enable row level security;
alter table public.agreements enable row level security;
alter table public.projects enable row level security;

create policy "anon all quotations" on public.quotations for all to anon using (true) with check (true);
create policy "anon all invoices" on public.invoices for all to anon using (true) with check (true);
create policy "anon all agreements" on public.agreements for all to anon using (true) with check (true);
create policy "anon all projects" on public.projects for all to anon using (true) with check (true);

-- NOTE: If you have already created the public.quotations table in Supabase, 
-- simply run these SQL queries in your Supabase SQL Editor to add the columns:
-- ALTER TABLE public.quotations ADD COLUMN IF NOT EXISTS creator text;
-- ALTER TABLE public.quotations ADD COLUMN IF NOT EXISTS service_type text DEFAULT 'web_dev';
-- ALTER TABLE public.quotations ADD COLUMN IF NOT EXISTS social_media_price numeric DEFAULT 0;
-- ALTER TABLE public.quotations ADD COLUMN IF NOT EXISTS social_media_duration int DEFAULT 1;
-- ALTER TABLE public.quotations ADD COLUMN IF NOT EXISTS usd_rate numeric DEFAULT 300;
-- ALTER TABLE public.quotations ADD COLUMN IF NOT EXISTS show_usd boolean DEFAULT false;

create table if not exists public.settings (
  key text primary key,
  value text not null
);

alter table public.settings enable row level security;
create policy "anon all settings" on public.settings for all to anon using (true) with check (true);

