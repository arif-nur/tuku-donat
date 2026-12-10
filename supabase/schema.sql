-- ============================================================================
-- tuku.donat — Supabase Database Schema (PostgreSQL)
-- Jalankan script ini di Supabase Dashboard -> SQL Editor jika ingin memakai
-- database online untuk sinkronisasi menu, stok, order, dan kasir (/admin).
-- ============================================================================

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
  outlet_id text not null,
  outlet_name text not null,
  order_type text not null check (order_type in ('pickup', 'delivery')),
  pickup_time text not null,
  customer_name text not null,
  customer_phone text not null,
  address text,
  payment_method text not null check (payment_method in ('qris', 'transfer', 'cashier')),
  items jsonb not null,
  subtotal integer not null,
  delivery_fee integer not null default 0,
  discount integer not null default 0,
  voucher_code text,
  total integer not null,
  points_earned integer not null default 0,
  status text not null default 'menunggu' check (status in ('menunggu', 'disiapkan', 'siap', 'selesai')),
  created_at timestamptz not null default now()
);

-- Migration-safe additions for UID, payment verification, and bundle orders.
alter table public.orders add column if not exists customer_uid text;
alter table public.orders add column if not exists payment_status text not null default 'belum_dibayar';
alter table public.orders add column if not exists bundle_items jsonb not null default '[]'::jsonb;

-- Index untuk mempercepat tampilan antrean kasir
create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_status on public.orders (status);

-- Aktifkan Row Level Security (RLS)
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Policy dasar agar PWA pelanggan bisa membaca produk & membuat order
drop policy if exists "Public read products" on public.products;
create policy "Public read products"
  on public.products for select
  using (true);

drop policy if exists "Public update products" on public.products;
create policy "Public update products"
  on public.products for update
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
