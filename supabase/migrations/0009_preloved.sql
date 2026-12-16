-- =====================================================================
-- Pre-Loved: categoría, prendas iniciales y "vendido" automático
-- Se puede correr más de una vez sin duplicar nada.
-- =====================================================================

-- 1) Categoría: se usa la existente (Preloved / Pre-Loved) o se crea.
update public.product_categories
   set name = 'Pre-Loved'
 where lower(regexp_replace(slug, '[^a-zA-Z]', '', 'g')) = 'preloved'
    or lower(regexp_replace(name, '[^a-zA-Z]', '', 'g')) = 'preloved';

insert into public.product_categories (slug, name, sort_order)
select 'preloved', 'Pre-Loved', 90
 where not exists (
   select 1 from public.product_categories
    where lower(regexp_replace(slug, '[^a-zA-Z]', '', 'g')) = 'preloved'
       or lower(regexp_replace(name, '[^a-zA-Z]', '', 'g')) = 'preloved');

-- 2) Prendas (piezas únicas: existencia 1).
with cat as (
  select id from public.product_categories
   where lower(regexp_replace(slug, '[^a-zA-Z]', '', 'g')) = 'preloved'
      or lower(regexp_replace(name, '[^a-zA-Z]', '', 'g')) = 'preloved'
   order by id limit 1
), data (provider_product_id, slug, name, description, images, provider_price, sale_price) as (
  values
  ('preloved-chaqueta-bomber', 'preloved-chaqueta-bomber', 'Chaqueta Bomber · Talla L', 'Pieza única Pre-Loved · Talla L.

• En excelente estado
• Estilo bomber moderno
• Cierre frontal de cremallera
• Tela ligera y cómoda
• Ideal para looks casuales y urbanos', array['https://soyericka.com/preloved-fotos/chaqueta-bomber.webp','https://soyericka.com/preloved-fotos/chaqueta-bomber-arte.webp'], 100, 100),
  ('preloved-vestido-zara', 'preloved-vestido-zara', 'Vestido Zara · Talla M', 'Pieza única Pre-Loved · Talla M.

• Marca Zara
• En excelente estado
• Diseño elegante y versátil
• Corte en línea A que estiliza la figura
• Ideal para uso diario o eventos casuales', array['https://soyericka.com/preloved-fotos/vestido-zara.webp','https://soyericka.com/preloved-fotos/vestido-zara-arte.webp'], 100, 100),
  ('preloved-vestido-estampado', 'preloved-vestido-estampado', 'Vestido Estampado · Talla M', 'Pieza única Pre-Loved · Talla M.

• En excelente estado
• Estampado delicado y moderno
• Botones laterales decorativos
• Mangas con vuelo
• Ideal para uso diario o salidas casuales', array['https://soyericka.com/preloved-fotos/vestido-estampado.webp','https://soyericka.com/preloved-fotos/vestido-estampado-arte.webp'], 100, 100),
  ('preloved-vestido-de-encaje', 'preloved-vestido-de-encaje', 'Vestido de Encaje · Talla S', 'Pieza única Pre-Loved · Talla S.

• En excelente estado
• Diseño elegante en encaje
• Corte ajustado y favorecedor
• Ideal para eventos especiales o salidas', array['https://soyericka.com/preloved-fotos/vestido-de-encaje.webp','https://soyericka.com/preloved-fotos/vestido-de-encaje-arte.webp'], 100, 100),
  ('preloved-vestido-elegante-negro', 'preloved-vestido-elegante-negro', 'Vestido Elegante Negro · Talla XL', 'Pieza única Pre-Loved · Talla XL.

• En excelente estado
• Diseño elegante con detalle bordado
• Cintura con cinta satinada
• Ideal para eventos especiales', array['https://soyericka.com/preloved-fotos/vestido-elegante-negro.webp','https://soyericka.com/preloved-fotos/vestido-elegante-negro-arte.webp'], 150, 150),
  ('preloved-vestido-floral', 'preloved-vestido-floral', 'Vestido Floral · Talla S', 'Pieza única Pre-Loved · Talla S.

• En excelente estado
• Estampado floral vibrante
• Mangas acampanadas
• Corte suelto y cómodo
• Ideal para uso diario o salidas casuales', array['https://soyericka.com/preloved-fotos/vestido-floral.webp','https://soyericka.com/preloved-fotos/vestido-floral-arte.webp'], 100, 100),
  ('preloved-vestido-estampado-clasico', 'preloved-vestido-estampado-clasico', 'Vestido Estampado Clásico · Talla M', 'Pieza única Pre-Loved · Talla M.

• En excelente estado
• Estampado elegante en blanco y negro
• Corte favorecedor
• Ideal para ocasiones especiales o eventos casuales', array['https://soyericka.com/preloved-fotos/vestido-estampado-clasico.webp','https://soyericka.com/preloved-fotos/vestido-estampado-clasico-arte.webp'], 100, 100),
  ('preloved-vestido-estilo-casual', 'preloved-vestido-estilo-casual', 'Vestido Estilo Casual · Talla M', 'Pieza única Pre-Loved · Talla M.

• En excelente estado
• Diseño moderno con estampado de plumas
• Fresco y cómodo
• Ideal para uso diario o salidas especiales', array['https://soyericka.com/preloved-fotos/vestido-estilo-casual.webp','https://soyericka.com/preloved-fotos/vestido-estilo-casual-arte.webp'], 100, 100),
  ('preloved-vestido-elegante-bordado-floral', 'preloved-vestido-elegante-bordado-floral', 'Vestido Elegante Bordado Floral · Talla L', 'Pieza única Pre-Loved · Talla L.

• En excelente estado
• Bordado floral de gran detalle
• Ideal para eventos especiales', array['https://soyericka.com/preloved-fotos/vestido-elegante-bordado-floral.webp','https://soyericka.com/preloved-fotos/vestido-elegante-bordado-floral-arte.webp'], 100, 100),
  ('preloved-blusa-estilo-moderno', 'preloved-blusa-estilo-moderno', 'Blusa Estilo Moderno · Talla S', 'Pieza única Pre-Loved · Talla S.

• En excelente estado
• Diseño moderno
• Versátil y cómoda', array['https://soyericka.com/preloved-fotos/blusa-estilo-moderno.webp','https://soyericka.com/preloved-fotos/blusa-estilo-moderno-arte.webp'], 100, 100),
  ('preloved-vestido-primera-comunion', 'preloved-vestido-primera-comunion', 'Vestido para Primera Comunión · Talla 12', 'Pieza única Pre-Loved · Talla 12.

• En excelente estado
• Diseño elegante y delicado
• Ideal para Primera Comunión y ocasiones especiales', array['https://soyericka.com/preloved-fotos/vestido-primera-comunion.webp','https://soyericka.com/preloved-fotos/vestido-primera-comunion-arte.webp'], 100, 100),
  ('preloved-blusa-estilo-boho', 'preloved-blusa-estilo-boho', 'Blusa Estilo Boho · Talla L', 'Pieza única Pre-Loved · Talla L.

• En excelente estado
• Tela ligera y fresca
• Ideal para un look casual y con estilo', array['https://soyericka.com/preloved-fotos/blusa-estilo-boho.webp','https://soyericka.com/preloved-fotos/blusa-estilo-boho-arte.webp'], 100, 100),
  ('preloved-chaleco-estilo-peluche', 'preloved-chaleco-estilo-peluche', 'Chaleco Estilo Peluche · Talla SM', 'Pieza única Pre-Loved · Talla SM.

• En excelente estado
• Suave, cómodo y con estilo
• Ideal para la temporada', array['https://soyericka.com/preloved-fotos/chaleco-estilo-peluche.webp','https://soyericka.com/preloved-fotos/chaleco-estilo-peluche-arte.webp'], 75, 75),
  ('preloved-vestido-animal-print', 'preloved-vestido-animal-print', 'Vestido Animal Print · Talla 6 de mujer', 'Pieza única Pre-Loved · Talla 6 de mujer.

• En excelente estado
• Tela ligera y cómoda
• Ideal para un look casual o de oficina', array['https://soyericka.com/preloved-fotos/vestido-animal-print.webp','https://soyericka.com/preloved-fotos/vestido-animal-print-arte.webp'], 100, 100)
)
insert into public.products
  (provider, provider_product_id, slug, name, description, images, provider_price, sale_price,
   availability, stock, category_id, active)
select 'ericka', d.provider_product_id, d.slug, d.name, d.description, d.images, d.provider_price, d.sale_price,
       'disponible', 1, (select id from cat), true
  from data d
on conflict (provider, provider_product_id) do update
   set name = excluded.name,
       description = excluded.description,
       images = excluded.images,
       provider_price = excluded.provider_price,
       sale_price = excluded.sale_price,
       category_id = excluded.category_id;

-- 3) Al pagarse un pedido, cada prenda Pre-Loved incluida queda como vendida
--    (son piezas únicas). Funciona con tarjeta (Recurrente) y con transferencia
--    cuando el pedido se marca como «pagado» en el panel.
create or replace function public.preloved_marcar_vendidas()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'pagado' and coalesce(old.status, '') not in ('pagado', 'enviado', 'entregado') then
    update public.products p
       set stock = 0, availability = 'agotado', updated_at = now()
      from public.order_items oi, public.product_categories c
     where oi.order_id = new.id
       and p.id = oi.product_id
       and c.id = p.category_id
       and (lower(regexp_replace(c.slug, '[^a-zA-Z]', '', 'g')) = 'preloved'
            or lower(regexp_replace(c.name, '[^a-zA-Z]', '', 'g')) = 'preloved');
  end if;
  return new;
end $$;

drop trigger if exists preloved_vendidas on public.orders;
create trigger preloved_vendidas
  after update of status on public.orders
  for each row execute function public.preloved_marcar_vendidas();
