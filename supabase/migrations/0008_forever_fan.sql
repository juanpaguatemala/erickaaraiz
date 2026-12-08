-- =====================================================================
-- Forever Fan by Soy Ericka — The Experience
-- Publicaciones (alertas, tips, curiosidades, historias), comunidad,
-- recuerdos con moderación y estadísticas. No toca tablas existentes.
-- =====================================================================

create table if not exists public.ff_posts (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('alerta','tip','curiosidad','historia')),
  slug text not null check (slug ~ '^[a-z0-9-]{2,120}$'),
  title text not null check (char_length(title) between 2 and 200),
  summary text,
  body text,
  image text,
  category text,
  priority text not null default 'normal' check (priority in ('urgente','alta','normal')),
  event_at timestamptz,
  event_tz text default 'America/Guatemala',
  link_url text check (link_url is null or link_url ~ '^https://'),
  link_label text,
  video_url text check (video_url is null or video_url ~ '^https://'),
  status text not null default 'borrador' check (status in ('borrador','publicado','oculto','archivado')),
  publish_at timestamptz not null default now(),
  expires_at timestamptz,
  views integer not null default 0,
  clicks integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (kind, slug)
);
create index if not exists ff_posts_pub_idx on public.ff_posts (kind, status, publish_at desc);

create table if not exists public.ff_members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  whatsapp text,
  country text,
  city text,
  interests text[] not null default '{}',
  has_tickets text check (has_tickets in ('si','no','pendiente')),
  wants_travel boolean not null default false,
  wants_gt_events boolean not null default false,
  privacy_consent boolean not null check (privacy_consent),
  marketing_consent boolean not null default false,
  source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists ff_members_email_uq on public.ff_members (lower(email));

create table if not exists public.ff_memories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  place text,
  title text not null,
  story text not null,
  photos text[] not null default '{}',          -- rutas en el bucket privado (pendiente) o URLs públicas (aprobado)
  publish_consent boolean not null check (publish_consent),
  rights_consent boolean not null check (rights_consent),
  status text not null default 'pendiente' check (status in ('pendiente','aprobado','rechazado')),
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists ff_memories_status_idx on public.ff_memories (status, created_at desc);

-- Estadísticas reales por día (visitas, clics, registros)
create table if not exists public.ff_metrics (
  day date not null default (now() at time zone 'America/Guatemala')::date,
  metric text not null check (metric ~ '^[a-z0-9_:.-]{2,80}$'),
  count integer not null default 0,
  primary key (day, metric)
);

create or replace function public.ff_track(p_metric text)
returns void language sql security definer set search_path = public as $$
  insert into public.ff_metrics (day, metric, count)
  values ((now() at time zone 'America/Guatemala')::date, p_metric, 1)
  on conflict (day, metric) do update set count = public.ff_metrics.count + 1;
$$;
revoke all on function public.ff_track(text) from public, anon, authenticated;

alter table public.ff_posts enable row level security;
alter table public.ff_members enable row level security;
alter table public.ff_memories enable row level security;
alter table public.ff_metrics enable row level security;

-- Público: solo publicaciones publicadas y vigentes. El resto, solo el servidor y el panel.
drop policy if exists ff_posts_public_read on public.ff_posts;
create policy ff_posts_public_read on public.ff_posts for select
  using (status = 'publicado' and publish_at <= now() and (expires_at is null or expires_at > now()));
drop policy if exists ff_posts_admin on public.ff_posts;
create policy ff_posts_admin on public.ff_posts for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists ff_members_admin on public.ff_members;
create policy ff_members_admin on public.ff_members for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists ff_memories_admin on public.ff_memories;
create policy ff_memories_admin on public.ff_memories for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists ff_metrics_admin on public.ff_metrics;
create policy ff_metrics_admin on public.ff_metrics for select using (public.is_admin());

-- Bucket privado para fotos de recuerdos pendientes de aprobación
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ff-privado', 'ff-privado', false, 8388608, array['image/jpeg','image/png','image/webp','image/heic','image/heif'])
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- Contenido inicial (se puede editar o archivar desde el panel)
-- ---------------------------------------------------------------------
insert into public.ff_posts (kind, slug, title, summary, body, priority, event_at, event_tz, link_url, link_label, status, expires_at) values
('alerta', 'preventa-banamex-9-diciembre',
 '¡Nueva oportunidad para conseguir tus entradas!',
 'Preventa Banamex: miércoles 9 de diciembre de 2026 a las 2:00 p. m. (hora de Ciudad de México y Guatemala).',
 E'La preventa para los conciertos del 17 y 18 de abril de 2027 en el Estadio GNP Seguros, Ciudad de México, inicia el miércoles 9 de diciembre de 2026 a las 2:00 p. m.\n\nImportante: esta preventa es exclusiva para tarjetahabientes de Banamex. Revisa en Ticketmaster México los requisitos y las tarjetas participantes antes de entrar a la fila.\n\nConciertos:\n- Sábado 17 de abril de 2027\n- Domingo 18 de abril de 2027\n- Estadio GNP Seguros, Ciudad de México\n- Horario anunciado: 9:00 p. m.\n\nPrepara tu cuenta, tu tarjeta y tu conexión con anticipación. ¡Mucha suerte!',
 'urgente', '2026-12-09 14:00:00-06', 'America/Mexico_City', 'https://www.ticketmaster.com.mx/', 'Ir a Ticketmaster México', 'publicado', '2026-12-10 06:00:00-06'),
('tip', 'prepara-tu-cuenta-antes-de-la-preventa',
 'Cómo preparar tu cuenta antes de una preventa',
 'Lo que conviene dejar listo uno o dos días antes para no perder tiempo en la fila.',
 E'Una preventa se gana con preparación. Estos pasos te ahorran minutos valiosos:\n\n- Crea o revisa tu cuenta de Ticketmaster México con anticipación y confirma que puedes iniciar sesión.\n- Verifica tu correo y tu número de teléfono en la cuenta.\n- Revisa qué tarjeta o código pide la preventa y tenlo a la mano.\n- Actualiza la app o el navegador y prueba tu conexión a internet.\n- Ten claras dos o tres opciones de localidad y tu presupuesto máximo.\n- Inicia sesión unos minutos antes de la hora de inicio.\n\nConsejo de Ericka: comparte tu plan con tus amigas para saber quién compra qué y no duplicar boletos.',
 'normal', null, null, null, null, 'publicado', null),
('tip', 'como-funciona-la-fila-virtual',
 'Cómo funciona una fila virtual',
 'Qué pasa cuando entras a la fila y cómo no perder tu lugar.',
 E'Cuando la demanda es alta, la boletera ordena a los compradores en una fila virtual:\n\n- Al entrar recibes un lugar asignado; tu posición puede depender de la hora de llegada o de un sorteo.\n- No recargues la página ni cierres el navegador: podrías perder tu lugar.\n- Usa una sola pestaña por cuenta, salvo que la plataforma indique otra cosa.\n- Cuando llegue tu turno tendrás un tiempo limitado para elegir y pagar.\n- Si ves «sin disponibilidad», espera unos minutos: a veces se liberan boletos de compras que no se completaron.\n\nPaciencia y buena conexión son tus mejores aliadas.',
 'normal', null, null, null, null, 'publicado', null),
('tip', 'como-evitar-estafas-con-boletos',
 'Cómo evitar estafas al comprar boletos',
 'Señales de alerta y recomendaciones para comprar con tranquilidad.',
 E'La emoción no debe ganarle a la prudencia:\n\n- Compra en la boletera oficial o en plataformas de reventa reconocidas.\n- Desconfía de precios demasiado bajos, de quien te presiona para pagar ya o de quien solo acepta depósitos.\n- Nunca compartas tus contraseñas, códigos de verificación ni datos completos de tu tarjeta por mensaje.\n- No compres boletos por fotografía: un mismo código puede venderse varias veces.\n- Si compras a un conocido, pide la transferencia oficial dentro de la plataforma.\n\nSi algo te parece raro, consulta con la comunidad antes de pagar.',
 'normal', null, null, null, null, 'publicado', null),
('tip', 'prepara-tu-metodo-de-pago',
 'Cómo preparar tu método de pago',
 'Evita que tu compra se caiga en el último paso.',
 E'Muchas compras fallan al momento de pagar. Para evitarlo:\n\n- Confirma que tu tarjeta está habilitada para compras en línea e internacionales si compras desde Guatemala.\n- Avisa a tu banco que harás una compra grande en otro país para que no la bloqueen.\n- Revisa tu límite disponible tomando en cuenta cargos por servicio.\n- Ten una segunda tarjeta como respaldo.\n- Ten tu teléfono cerca por si el banco envía un código de verificación.',
 'normal', null, null, null, null, 'publicado', null),
('curiosidad', 'nacieron-en-orlando-1993',
 '¿Sabías que el grupo se formó en Orlando en 1993?',
 'El inicio de una de las agrupaciones pop más queridas de los años noventa.',
 E'La agrupación se formó en Orlando, Florida, en 1993. Desde entonces, sus cinco voces marcaron a toda una generación de fans en todo el mundo.\n\nForever Fan comparte esta curiosidad con fines informativos y de celebración; no tiene relación oficial con los artistas.',
 'normal', null, null, null, null, 'publicado', null),
('curiosidad', 'millennium-el-album-de-una-generacion',
 'Millennium, el álbum de una generación',
 'Publicado en 1999, incluye uno de sus temas más recordados.',
 E'El álbum «Millennium» se publicó en 1999 e incluye «I Want It That Way», una de las canciones más recordadas del pop de esa década. La gira que viene a Ciudad de México en 2027 lleva justamente el nombre «Into The Millennium».\n\nForever Fan comparte esta curiosidad con fines informativos y de celebración; no tiene relación oficial con los artistas.',
 'normal', null, null, null, null, 'publicado', null)
on conflict (kind, slug) do nothing;
