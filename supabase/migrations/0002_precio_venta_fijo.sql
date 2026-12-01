-- =====================================================================
-- Precio de venta fijo por producto (opcional)
-- Si sale_price tiene valor, la tienda vende a ese precio.
-- Si está vacío, se sigue calculando: precio del proveedor × (1 + recargo).
-- =====================================================================

alter table public.products
  add column if not exists sale_price numeric(12,2) check (sale_price is null or sale_price >= 5);

-- La búsqueda ahora devuelve sale_price y filtra/ordena por el precio real de venta.
drop function if exists public.search_products(text, text, numeric, numeric, numeric, int, int, text);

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
  provider_price numeric, sale_price numeric, availability text, stock int,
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
      coalesce(p.sale_price, round(p.provider_price * (1 + p_markup), 2)) as final_price,
      case when (select term from params) is null then 0
           else similarity(public.f_unaccent(lower(p.name)), (select term from params)) end as score
    from public.products p
    left join public.product_categories c on c.id = p.category_id
    where p.active
      and (p_category is null or c.slug = p_category)
      and (
        (select term from params) is null
        or public.f_unaccent(lower(p.name)) like '%' || (select term from params) || '%'
        or public.f_unaccent(lower(coalesce(p.description, ''))) like '%' || (select term from params) || '%'
        or public.f_unaccent(lower(coalesce(c.name, ''))) like '%' || (select term from params) || '%'
        or public.f_unaccent(lower(p.name)) % (select term from params)
      )
  ),
  filtered as (
    select * from base
    where (p_min_price is null or final_price >= p_min_price)
      and (p_max_price is null or final_price <= p_max_price)
  )
  select b.id, b.slug, b.name, b.description, b.images, b.provider_price, b.sale_price, b.availability, b.stock,
         b.c_slug, b.c_name, b.provider_url, b.featured_rank,
         count(*) over () as total_count
  from filtered b
  order by
    case when p_sort = 'precio_asc' then b.final_price end asc nulls last,
    case when p_sort = 'precio_desc' then b.final_price end desc nulls last,
    case when p_sort = 'recientes' then b.created_at end desc nulls last,
    (b.availability = 'agotado') asc,
    b.score desc,
    b.name asc
  limit greatest(1, least(p_page_size, 48))
  offset (greatest(p_page, 1) - 1) * greatest(1, least(p_page_size, 48));
$$;
