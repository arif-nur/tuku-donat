-- ============================================================================
-- tuku.donat — Supabase Database Schema (PostgreSQL) — Migration-Safe
-- Jalankan script ini di Supabase Dashboard -> SQL Editor.
-- Aman dijalankan ulang tanpa menghapus data produksi yang sudah ada.
-- ============================================================================

create table if not exists public.customers (
  uid text primary key,
  name text not null default 'Sobat Donat',
  email text,
  phone text not null default '',
  registered_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key,
  name text not null,
  description text not null default '',
  price integer not null,
  original_price integer,
  category text not null,
  image text not null default '/images/donat-coklat-lumer.svg',
  is_favorite boolean not null default false,
  is_available boolean not null default true,
  stock integer not null default 20,
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key,
  order_number text not null,
  customer_uid text not null,
  customer_email text,
  outlet_id text not null,
  outlet_name text not null,
  order_type text not null check (order_type in ('pickup', 'delivery')),
  pickup_date text not null default '',
  pickup_time text not null,
  customer_name text not null,
  customer_phone text not null,
  address text,
  payment_method text not null check (payment_method in ('qris', 'transfer', 'cash')),
  payment_status text not null default 'belum_dibayar',
  payment_proof text,
  items jsonb not null,
  subtotal integer not null,
  delivery_fee integer not null default 0,
  discount integer not null default 0,
  total integer not null,
  points_earned integer not null default 0,
  status text not null default 'menunggu',
  stock_restored boolean not null default false,
  created_at timestamptz not null default now()
);

-- Migrasi aman untuk tabel orders yang sudah ada
alter table public.orders add column if not exists customer_uid text;
alter table public.orders add column if not exists customer_email text;
alter table public.orders add column if not exists pickup_date text not null default '';
alter table public.orders add column if not exists payment_status text not null default 'belum_dibayar';
alter table public.orders add column if not exists payment_proof text;
alter table public.orders add column if not exists bundle_items jsonb not null default '[]'::jsonb;
alter table public.orders add column if not exists stock_restored boolean not null default false;

-- Index untuk mempercepat analitik pelanggan & antrean kasir
create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_customer_uid on public.orders (customer_uid);

-- Aktifkan Row Level Security (RLS)
alter table public.customers enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Policy dasar
drop policy if exists "Public read products" on public.products;
create policy "Public read products"
  on public.products for select
  using (true);

drop policy if exists "Public update products" on public.products;
create policy "Public update products"
  on public.products for update
  using (true);

drop policy if exists "Public upsert customers" on public.customers;
create policy "Public upsert customers"
  on public.customers for insert
  with check (true);

drop policy if exists "Public update customers" on public.customers;
create policy "Public update customers"
  on public.customers for update
  using (true);

drop policy if exists "Public read customers" on public.customers;
create policy "Public read customers"
  on public.customers for select
  using (true);

drop policy if exists "Public insert orders" on public.orders;
create policy "Public insert orders"
  on public.orders for insert
  with check (true);

drop policy if exists "Public read orders" on public.orders;
create policy "Public read orders"
  on public.orders for select
  using (true);

drop policy if exists "Public update orders" on public.orders;
create policy "Public update orders"
  on public.orders for update
  using (true);
