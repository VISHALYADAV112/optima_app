create extension if not exists pgcrypto;

do $$
begin
  create type public.app_role as enum ('customer', 'salesperson');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.app_role not null default 'customer',
  full_name text not null default '',
  company_name text,
  customer_code text unique,
  phone text,
  territory text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, role, full_name, company_name, phone)
  values (
    new.id,
    'customer',
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'company_name', ''),
    nullif(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.current_app_role()
returns public.app_role
language sql
stable
security definer set search_path = public, pg_temp
as $$
  select role from public.profiles where id = auth.uid();
$$;

revoke all on function public.current_app_role() from public;
grant execute on function public.current_app_role() to authenticated;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid not null references public.profiles(id) on delete restrict,
  assigned_salesperson_id uuid references public.profiles(id) on delete set null,
  status text not null default 'Processing',
  ordered_at timestamptz not null default now(),
  expected_delivery_date date,
  total_amount numeric(14, 2) not null default 0,
  currency text not null default 'INR',
  shipping_from text,
  shipping_to text,
  vehicle_number text,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text,
  product_name text not null,
  quantity numeric(14, 3) not null,
  unit text not null default 'kg'
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  kind text not null,
  meta text,
  storage_path text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.profiles(id) on delete set null,
  assigned_salesperson_id uuid references public.profiles(id) on delete set null,
  intent text not null,
  product_id text,
  bird_types text[] not null default '{}',
  flock_size text,
  region text,
  contact_name text not null,
  phone text not null,
  email text,
  message text,
  callback_requested boolean not null default true,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists public.sales_activities (
  id uuid primary key default gen_random_uuid(),
  salesperson_id uuid not null references public.profiles(id) on delete cascade,
  customer_id uuid references public.profiles(id) on delete set null,
  kind text not null,
  title text not null,
  due_at timestamptz not null,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists orders_customer_id_idx on public.orders(customer_id);
create index if not exists orders_salesperson_id_idx on public.orders(assigned_salesperson_id);
create index if not exists order_items_order_id_idx on public.order_items(order_id);
create index if not exists documents_customer_id_idx on public.documents(customer_id);
create index if not exists enquiries_customer_id_idx on public.enquiries(customer_id);
create index if not exists enquiries_salesperson_id_idx on public.enquiries(assigned_salesperson_id);
create index if not exists sales_activities_salesperson_id_idx on public.sales_activities(salesperson_id);

alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.documents enable row level security;
alter table public.enquiries enable row level security;
alter table public.sales_activities enable row level security;

drop policy if exists "profiles read own or assigned customers" on public.profiles;
create policy "profiles read own or assigned customers"
on public.profiles for select
to authenticated
using (
  id = auth.uid()
  or (
    public.current_app_role() = 'salesperson'
    and role = 'customer'
    and (
      exists (
        select 1 from public.orders
        where orders.customer_id = profiles.id
          and orders.assigned_salesperson_id = auth.uid()
      )
      or exists (
        select 1 from public.enquiries
        where enquiries.customer_id = profiles.id
          and enquiries.assigned_salesperson_id = auth.uid()
      )
    )
  )
);

drop policy if exists "profiles update own non-role fields" on public.profiles;
create policy "profiles update own non-role fields"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "orders read own or assigned" on public.orders;
create policy "orders read own or assigned"
on public.orders for select
to authenticated
using (customer_id = auth.uid() or assigned_salesperson_id = auth.uid());

drop policy if exists "salespeople update assigned orders" on public.orders;
create policy "salespeople update assigned orders"
on public.orders for update
to authenticated
using (assigned_salesperson_id = auth.uid() and public.current_app_role() = 'salesperson')
with check (assigned_salesperson_id = auth.uid() and public.current_app_role() = 'salesperson');

drop policy if exists "order items follow visible order" on public.order_items;
create policy "order items follow visible order"
on public.order_items for select
to authenticated
using (
  exists (
    select 1 from public.orders
    where orders.id = order_items.order_id
      and (orders.customer_id = auth.uid() or orders.assigned_salesperson_id = auth.uid())
  )
);

drop policy if exists "documents read own or assigned account" on public.documents;
create policy "documents read own or assigned account"
on public.documents for select
to authenticated
using (
  customer_id = auth.uid()
  or (
    public.current_app_role() = 'salesperson'
    and exists (
      select 1 from public.orders
      where orders.customer_id = documents.customer_id
        and orders.assigned_salesperson_id = auth.uid()
    )
  )
);

drop policy if exists "public can create enquiries" on public.enquiries;
create policy "public can create enquiries"
on public.enquiries for insert
to anon, authenticated
with check (customer_id is null or customer_id = auth.uid());

drop policy if exists "enquiries read own or assigned" on public.enquiries;
create policy "enquiries read own or assigned"
on public.enquiries for select
to authenticated
using (customer_id = auth.uid() or assigned_salesperson_id = auth.uid());

drop policy if exists "salespeople update assigned enquiries" on public.enquiries;
create policy "salespeople update assigned enquiries"
on public.enquiries for update
to authenticated
using (assigned_salesperson_id = auth.uid() and public.current_app_role() = 'salesperson')
with check (assigned_salesperson_id = auth.uid() and public.current_app_role() = 'salesperson');

drop policy if exists "salespeople manage own activities" on public.sales_activities;
create policy "salespeople manage own activities"
on public.sales_activities for all
to authenticated
using (salesperson_id = auth.uid() and public.current_app_role() = 'salesperson')
with check (salesperson_id = auth.uid() and public.current_app_role() = 'salesperson');

revoke all on public.profiles from anon, authenticated;
revoke all on public.orders from anon, authenticated;
revoke all on public.order_items from anon, authenticated;
revoke all on public.documents from anon, authenticated;
revoke all on public.enquiries from anon, authenticated;
revoke all on public.sales_activities from anon, authenticated;

grant select on public.profiles to authenticated;
grant update (full_name, company_name, phone, updated_at) on public.profiles to authenticated;
grant select, update on public.orders to authenticated;
grant select on public.order_items to authenticated;
grant select on public.documents to authenticated;
grant insert on public.enquiries to anon, authenticated;
grant select, update on public.enquiries to authenticated;
grant select, insert, update, delete on public.sales_activities to authenticated;

insert into storage.buckets (id, name, public)
values ('customer-documents', 'customer-documents', false)
on conflict (id) do update set public = false;

drop policy if exists "customers read own document objects" on storage.objects;
create policy "customers read own document objects"
on storage.objects for select
to authenticated
using (
  bucket_id = 'customer-documents'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or (
      public.current_app_role() = 'salesperson'
      and exists (
        select 1 from public.orders
        where orders.customer_id::text = (storage.foldername(name))[1]
          and orders.assigned_salesperson_id = auth.uid()
      )
    )
  )
);

comment on type public.app_role is
  'Portal role. Promote staff accounts with: update public.profiles set role = ''salesperson'', territory = ''...'' where id = ''...'';';
