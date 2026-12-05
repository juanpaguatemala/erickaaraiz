-- =====================================================================
-- Listas de deseos compartibles (sin cuenta) y marcas de "ya lo compré"
-- Solo el servidor (clave de servicio) lee y escribe; el panel puede leer.
-- =====================================================================
create table if not exists public.wishlists (
  id text primary key check (id ~ '^[a-z0-9]{6,16}$'),
  name text not null check (char_length(name) between 1 and 80),
  product_ids uuid[] not null check (cardinality(product_ids) between 1 and 60),
  created_at timestamptz not null default now()
);

create table if not exists public.wishlist_gifts (
  wishlist_id text not null references public.wishlists(id) on delete cascade,
  product_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (wishlist_id, product_id)
);

alter table public.wishlists enable row level security;
alter table public.wishlist_gifts enable row level security;

drop policy if exists wishlists_admin_read on public.wishlists;
create policy wishlists_admin_read on public.wishlists for select using (public.is_admin());
drop policy if exists wishlist_gifts_admin_read on public.wishlist_gifts;
create policy wishlist_gifts_admin_read on public.wishlist_gifts for select using (public.is_admin());

create index if not exists wishlists_created_idx on public.wishlists (created_at desc);
