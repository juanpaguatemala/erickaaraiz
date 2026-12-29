-- =====================================================================
-- Pre-Loved: segunda tanda de prendas (29 dic 2026).
-- Se puede correr más de una vez sin duplicar nada.
-- =====================================================================
with cat as (
  select id from public.product_categories
   where lower(regexp_replace(slug, '[^a-zA-Z]', '', 'g')) = 'preloved'
      or lower(regexp_replace(name, '[^a-zA-Z]', '', 'g')) = 'preloved'
   order by id limit 1
), data (provider_product_id, slug, name, description, images, provider_price, sale_price) as (
  values
  ('preloved-blusa-satinada', 'preloved-blusa-satinada', 'Blusa Satinada · Talla S', 'Pieza única Pre-Loved · Talla S.

• En excelente estado
• Tela satinada con bonito brillo
• Tirantes delgados
• Corte ligero y elegante
• Ideal para ocasiones especiales o casuales', array['https://soyericka.com/preloved-fotos/blusa-satinada.webp', 'https://soyericka.com/preloved-fotos/blusa-satinada-arte.webp'], 75, 75),
  ('preloved-blusa-manga-larga', 'preloved-blusa-manga-larga', 'Blusa de Manga Larga · Talla XS/S', 'Pieza única Pre-Loved · Talla XS/S.

• En excelente estado
• Diseño clásico y versátil
• Bolsillos frontales con botón
• Ideal para looks casuales o de oficina', array['https://soyericka.com/preloved-fotos/blusa-manga-larga.webp', 'https://soyericka.com/preloved-fotos/blusa-manga-larga-arte.webp'], 75, 75),
  ('preloved-blusa-sin-mangas', 'preloved-blusa-sin-mangas', 'Blusa Sin Mangas · Talla M', 'Pieza única Pre-Loved · Talla M.

• En excelente estado
• Detalle de volantes en el frente
• Botones frontales
• Corte cómodo y femenino', array['https://soyericka.com/preloved-fotos/blusa-sin-mangas.webp', 'https://soyericka.com/preloved-fotos/blusa-sin-mangas-arte.webp'], 75, 75),
  ('preloved-blusa-de-tirantes', 'preloved-blusa-de-tirantes', 'Blusa de Tirantes · Talla M', 'Pieza única Pre-Loved · Talla M.

• En excelente estado
• Diseño fresco y versátil
• Tirantes ajustables
• Pretina elástica con detalle fruncido', array['https://soyericka.com/preloved-fotos/blusa-de-tirantes.webp', 'https://soyericka.com/preloved-fotos/blusa-de-tirantes-arte.webp'], 75, 75),
  ('preloved-chaleco-acolchado-reversible', 'preloved-chaleco-acolchado-reversible', 'Chaleco Acolchado Reversible · Talla M', 'Pieza única Pre-Loved · Talla M.

• En excelente estado
• Diseño acolchado y ligero
• Doble vista (azul marino / fucsia)
• Cierre frontal de cremallera
• Bolsillos laterales
• Ideal para los días frescos', array['https://soyericka.com/preloved-fotos/chaleco-acolchado-reversible.webp', 'https://soyericka.com/preloved-fotos/chaleco-acolchado-reversible-arte.webp'], 125, 125),
  ('preloved-chaleco-acolchado-lila', 'preloved-chaleco-acolchado-lila', 'Chaleco Acolchado · Talla M/L', 'Pieza única Pre-Loved · Talla M/L.

• En excelente estado
• Diseño ligero y abrigador
• Relleno tipo acolchado para mayor confort
• Cierre frontal de cremallera
• Corte femenino y versátil
• Ideal para los días frescos', array['https://soyericka.com/preloved-fotos/chaleco-acolchado-lila.webp', 'https://soyericka.com/preloved-fotos/chaleco-acolchado-lila-arte.webp'], 125, 125),
  ('preloved-blazer-clasico', 'preloved-blazer-clasico', 'Blazer Clásico · Talla S', 'Pieza única Pre-Loved · Talla S.

• En excelente estado
• Diseño clásico y elegante
• Tela texturizada con relieve
• Cierre de 2 botones
• Bolsillos con tapa
• Ideal para looks formales o de oficina', array['https://soyericka.com/preloved-fotos/blazer-clasico.webp', 'https://soyericka.com/preloved-fotos/blazer-clasico-arte.webp'], 100, 100),
  ('preloved-vestido-estampado-retro', 'preloved-vestido-estampado-retro', 'Vestido Estampado Retro · Talla M', 'Pieza única Pre-Loved · Talla M.

• En excelente estado
• Estampado retro multicolor
• Corte en A muy favorecedor
• Manga corta
• Tela cómoda y con buena caída', array['https://soyericka.com/preloved-fotos/vestido-estampado-retro.webp', 'https://soyericka.com/preloved-fotos/vestido-estampado-retro-arte.webp'], 100, 100),
  ('preloved-vestido-floral-capas', 'preloved-vestido-floral-capas', 'Vestido Floral · Talla M', 'Pieza única Pre-Loved · Talla M.

• En excelente estado
• Diseño de capas con vuelo
• Estampado floral delicado
• Tirantes ajustables
• Cintura con ajuste (y lazo decorativo)
• Ideal para un look fresco y femenino', array['https://soyericka.com/preloved-fotos/vestido-floral-capas.webp', 'https://soyericka.com/preloved-fotos/vestido-floral-capas-arte.webp'], 100, 100)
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
