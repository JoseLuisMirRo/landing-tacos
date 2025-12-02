-- Create orders table for taco purchases
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  taco_count integer not null check (taco_count > 0),
  total_price numeric(10, 2) not null,
  paid boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table public.orders enable row level security;

-- Allow anyone to read orders (for admin page)
create policy "orders_select_all"
  on public.orders for select
  using (true);

-- Allow anyone to insert orders (for ordering page)
create policy "orders_insert_all"
  on public.orders for insert
  with check (true);

-- Allow anyone to update orders (for admin to mark as paid)
create policy "orders_update_all"
  on public.orders for update
  using (true);

-- Allow anyone to delete orders (for admin to remove orders)
create policy "orders_delete_all"
  on public.orders for delete
  using (true);
