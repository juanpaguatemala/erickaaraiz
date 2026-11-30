-- =====================================================================
-- Plataforma Ericka — esquema inicial
-- Ejecutar en Supabase: SQL Editor → pegar todo → Run
-- =====================================================================

create extension if not exists unaccent;
create extension if not exists pg_trgm;

-- unaccent() no es IMMUTABLE; este envoltorio permite usarlo en índices.
create or replace function public.f_unaccent(text)
returns text language sql immutable parallel safe strict as
$$ select public.unaccent('public.unaccent'::regdictionary, $1) $$;

-- ---------------------------------------------------------------------
-- Administradores
-- ---------------------------------------------------------------------
create table if not exists public.admin_users (
  email text primary key,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as
$$
  select exists (
    select 1 from public.admin_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  )
$$;

-- ---------------------------------------------------------------------
-- Contenido editable (textos, redes, precios, media kit)
-- Cada fila es un bloque JSON identificado por una clave.
-- ---------------------------------------------------------------------
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Galería
-- ---------------------------------------------------------------------
create table if not exists public.gallery_categories (
  id serial primary key,
  slug text unique not null,
  name text not null,
  sort_order int not null default 0
);

create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  category_id int references public.gallery_categories(id) on delete set null,
  url text not null,
  storage_path text,
  caption text,
  alt text,
  sort_order int not null default 0,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists gallery_photos_sort_idx on public.gallery_photos (sort_order, created_at desc);

-- ---------------------------------------------------------------------
-- Colaboraciones
-- ---------------------------------------------------------------------
create table if not exists public.collaboration_services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  sort_order int not null default 0,
  active boolean not null default true
);

create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  brand_name text not null,
  logo_url text,
  media_type text not null default 'image' check (media_type in ('image','video','link')),
  media_url text,
  link_url text,
  description text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.brand_inquiries (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_name text not null,
  email text not null,
  phone text,
  collaboration_type text,
  budget text,
  description text,
  status text not null default 'nuevo' check (status in ('nuevo','en_conversacion','cerrado','descartado')),
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Catálogo
-- ---------------------------------------------------------------------
create table if not exists public.product_categories (
  id serial primary key,
  slug text unique not null,
  name text not null,
  sort_order int not null default 0
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  provider text not null default 'comprayagt',
  provider_product_id text not null,
  slug text unique not null,
  name text not null,
  description text,
  images text[] not null default '{}',
  provider_price numeric(12,2) not null check (provider_price >= 0),
  availability text not null default 'disponible'
    check (availability in ('disponible','agotado','consultar')),
  stock int,
  category_id int references public.product_categories(id) on delete set null,
  provider_url text,
  -- Solo si el proveedor comparte datos verificables (ventas, valoraciones).
  popularity jsonb,
  active boolean not null default true,
  -- 1..6 = posición en "Los favoritos del momento" (elegidos a mano)
  featured_rank int check (featured_rank between 1 and 6),
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_product_id)
);
create unique index if not exists products_featured_rank_uidx
  on public.products (featured_rank) where featured_rank is not null;
create index if not exists products_name_trgm_idx
  on public.products using gin (public.f_unaccent(lower(name)) gin_trgm_ops);
create index if not exists products_category_idx on public.products (category_id);

-- Búsqueda del lado del servidor, con paginación y filtros.
-- Los filtros de precio se aplican sobre el PRECIO DE VENTA (proveedor × (1 + recargo)).
create or replace function public.search_products(
  p_q text default null,
  p_category text default null,
  p_min_price numeric default null,
  p_max_price numeric default null,
  p_markup numeric default 0.18,
  p_page int default 1,
  p_page_size int default 12,
  p_sort text default 'relevancia'
)
returns table (
  id uuid, slug text, name text, description text, images text[],
  provider_price numeric, availability text, stock int,
  category_slug text, category_name text, provider_url text,
  featured_rank int, total_count bigint
)
language sql stable as
$$
  with params as (
    select nullif(trim(public.f_unaccent(lower(coalesce(p_q, '')))), '') as term
  ),
  base as (
    select p.*, c.slug as c_slug, c.name as c_name,
      case when (select term from params) is null then 0
           else similarity(public.f_unaccent(lower(p.name)), (select term from params)) end as score
    from public.products p
    left join public.product_categories c on c.id = p.category_id
    where p.active
      and (p_category is null or c.slug = p_category)
      and (p_min_price is null or round(p.provider_price * (1 + p_markup), 2) >= p_min_price)
      and (p_max_price is null or round(p.provider_price * (1 + p_markup), 2) <= p_max_price)
      and (
        (select term from params) is null
        or public.f_unaccent(lower(p.name)) like '%' || (select term from params) || '%'
        or public.f_unaccent(lower(coalesce(p.description, ''))) like '%' || (select term from params) || '%'
        or public.f_unaccent(lower(coalesce(c.name, ''))) like '%' || (select term from params) || '%'
        or public.f_unaccent(lower(p.name)) % (select term from params)
      )
  )
  select b.id, b.slug, b.name, b.description, b.images, b.provider_price, b.availability, b.stock,
         b.c_slug, b.c_name, b.provider_url, b.featured_rank,
         count(*) over () as total_count
  from base b
  order by
    case when p_sort = 'precio_asc' then b.provider_price end asc nulls last,
    case when p_sort = 'precio_desc' then b.provider_price end desc nulls last,
    case when p_sort = 'recientes' then b.created_at end desc nulls last,
    (b.availability = 'agotado') asc,
    b.score desc,
    b.name asc
  limit greatest(1, least(p_page_size, 48))
  offset (greatest(p_page, 1) - 1) * greatest(1, least(p_page_size, 48));
$$;

-- ---------------------------------------------------------------------
-- Pedidos
-- ---------------------------------------------------------------------
create sequence if not exists public.order_number_seq start 1001;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint unique not null default nextval('public.order_number_seq'),
  customer_name text not null,
  email text not null,
  phone text not null,
  address text not null,
  department text not null,
  municipality text not null,
  notes text,
  subtotal numeric(12,2) not null,
  shipping numeric(12,2) not null,
  total numeric(12,2) not null,
  currency text not null default 'GTQ',
  status text not null default 'pendiente'
    check (status in ('pendiente','pagado','fallido','cancelado','enviado','entregado')),
  recurrente_checkout_id text unique,
  recurrente_payment_id text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  provider_url text,
  provider_price numeric(12,2) not null,
  unit_price numeric(12,2) not null,
  quantity int not null check (quantity > 0),
  line_total numeric(12,2) not null
);
create index if not exists order_items_order_idx on public.order_items (order_id);

create table if not exists public.webhook_events (
  id text primary key,          -- svix-id, para idempotencia
  event_type text,
  received_at timestamptz not null default now()
);

-- updated_at automático
create or replace function public.touch_updated_at() returns trigger language plpgsql as
$$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();
drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

-- =====================================================================
-- Seguridad (RLS)
-- Lectura pública del contenido publicado; escritura solo administradores.
-- Formularios y pedidos se insertan desde el servidor con la service role.
-- =====================================================================
alter table public.admin_users enable row level security;
alter table public.site_settings enable row level security;
alter table public.gallery_categories enable row level security;
alter table public.gallery_photos enable row level security;
alter table public.collaboration_services enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.brand_inquiries enable row level security;
alter table public.contact_messages enable row level security;
alter table public.product_categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.webhook_events enable row level security;

-- lectura pública
create policy "public read settings" on public.site_settings for select using (true);
create policy "public read gallery cats" on public.gallery_categories for select using (true);
create policy "public read photos" on public.gallery_photos for select using (true);
create policy "public read services" on public.collaboration_services for select using (active or public.is_admin());
create policy "public read portfolio" on public.portfolio_items for select using (published or public.is_admin());
create policy "public read product cats" on public.product_categories for select using (true);
create policy "public read products" on public.products for select using (active or public.is_admin());

-- administración
create policy "admin all settings" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all gallery cats" on public.gallery_categories for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all photos" on public.gallery_photos for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all services" on public.collaboration_services for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all portfolio" on public.portfolio_items for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all inquiries" on public.brand_inquiries for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all messages" on public.contact_messages for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all product cats" on public.product_categories for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all products" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all orders" on public.orders for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all order items" on public.order_items for all using (public.is_admin()) with check (public.is_admin());
create policy "admin read admins" on public.admin_users for select using (public.is_admin());

-- =====================================================================
-- Almacenamiento de imágenes (bucket público "media")
-- =====================================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "media public read" on storage.objects for select using (bucket_id = 'media');
create policy "media admin insert" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
create policy "media admin update" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
create policy "media admin delete" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());

-- =====================================================================
-- Datos iniciales (sin información personal inventada)
-- =====================================================================
insert into public.gallery_categories (slug, name, sort_order) values
  ('estilo-de-vida', 'Estilo de vida', 1),
  ('belleza', 'Belleza', 2),
  ('momentos-especiales', 'Momentos especiales', 3),
  ('hogar', 'Hogar', 4),
  ('eventos', 'Eventos', 5),
  ('colaboraciones', 'Colaboraciones', 6)
on conflict (slug) do nothing;

insert into public.product_categories (slug, name, sort_order) values
  ('belleza', 'Belleza', 1),
  ('accesorios', 'Accesorios', 2),
  ('cuidado-personal', 'Cuidado personal', 3),
  ('bolsos', 'Bolsos', 4),
  ('organizacion', 'Organización', 5),
  ('estilo-de-vida', 'Estilo de vida', 6)
on conflict (slug) do nothing;

insert into public.collaboration_services (title, description, sort_order) values
  ('Reels patrocinados', null, 1),
  ('Historias de Instagram y Facebook', null, 2),
  ('Creación de contenido UGC', null, 3),
  ('Fotografía de productos', null, 4),
  ('Demostraciones de productos', null, 5),
  ('Unboxing', null, 6),
  ('Reseñas', null, 7),
  ('Transmisiones en vivo', null, 8),
  ('Embajadora de marca', null, 9),
  ('Cobertura de eventos', null, 10);

-- Después de crear tu usuario en Authentication → Users, agrégalo como administrador:
-- insert into public.admin_users (email) values ('correo-de-ericka@ejemplo.com');
