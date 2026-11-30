# Plataforma de Ericka

Marca personal, galería, colaboraciones con marcas y tienda en línea.
Next.js 16 · TypeScript · Tailwind CSS · Supabase · Recurrente · Vercel. Precios en quetzales.

## Puesta en marcha (unos 30 minutos)

### 1. Supabase
1. Crea un proyecto en [supabase.com](https://supabase.com).
2. **SQL Editor → New query**: pega todo `supabase/migrations/0001_init.sql` y ejecútalo.
   Crea las tablas, la seguridad (RLS), el bucket de imágenes `media` y las categorías iniciales.
3. **Authentication → Users → Add user**: crea el usuario de Ericka (correo y contraseña).
4. En el SQL Editor, dale permiso de administradora:
   ```sql
   insert into public.admin_users (email) values ('correo-de-ericka@ejemplo.com');
   ```
5. **Project Settings → API**: copia la URL, la `anon key` y la `service_role key`.

### 2. Vercel
1. Sube esta carpeta a un repositorio de GitHub e impórtalo en Vercel.
2. Agrega las variables de entorno de `.env.example` (Settings → Environment Variables).
   `NEXT_PUBLIC_SITE_URL` debe ser el dominio final (por ejemplo `https://ericka.com`).
3. Despliega.

### 3. Recurrente
1. En Recurrente, copia la llave pública y la secreta a `RECURRENTE_PUBLIC_KEY` y `RECURRENTE_SECRET_KEY`.
   Para pruebas usa un Sandbox (tarjeta de prueba `4242 4242 4242 4242`).
2. Crea un webhook que apunte a `https://TU-DOMINIO/api/recurrente/webhook`
   con los eventos `intent.succeeded` e `intent.failed`.
   Copia su secreto (`whsec_…`) a `RECURRENTE_WEBHOOK_SECRET` y vuelve a desplegar.

### 4. Contenido
Entra a `https://TU-DOMINIO/admin` y completa **Contenido y redes**, la **Galería**, las **Colaboraciones**
y los **Productos**. Todo lo que quede vacío no se muestra en el sitio.

## Cómo funciona la tienda

**Catálogo.** CompraYa GT no publica una API ni un feed de productos, así que el catálogo es propio:
- Productos uno por uno desde el panel, o
- **Importación CSV** (plantilla en `/plantilla-productos.csv`). Reimportar el mismo `id_proveedor` actualiza precio y disponibilidad sin duplicar.

Columnas: `id_proveedor, nombre, descripcion, precio_proveedor, disponibilidad, existencias, categoria, url_original, imagenes, popularidad, activo`.
Las imágenes van separadas por `|`. Acepta precios como `Q1,399.00` y archivos separados por coma o punto y coma.

**Feed autorizado (preparado).** Si CompraYa GT entrega un enlace de catálogo (CSV o JSON) con permiso por escrito,
coloca la URL en `COMPRAYA_FEED_URL` (y `COMPRAYA_FEED_TOKEN` si lo requiere) y define `CRON_SECRET`.
Vercel ejecutará `/api/cron/sync-catalogo` una vez al día, alrededor de las 3:00 a. m. de Guatemala (`vercel.json`; el plan Hobby solo permite tareas diarias). Sin esa variable no hace nada: no hay scraping.
Si algún día existe una API de búsqueda en vivo, se implementa `CatalogProvider` en `lib/providers/` y se registra en `lib/providers/index.ts`; si falla, se usa el catálogo local automáticamente.

**Precios** (`lib/pricing.ts`, configurables en el panel):
- Precio de venta = precio del proveedor × 1.18
- Envío Q30, **una vez por pedido** (configurable a "por producto")
- Ejemplo: Q100 → Q118 → Q148 con envío
- Los totales siempre se recalculan en el servidor con los precios de la base de datos.

**Los favoritos del momento.** Se eligen a mano (posiciones 1 a 6) en Productos. El sitio no afirma que sean los más vendidos.
Si el proveedor llega a compartir ventas o valoraciones, se guardan en la columna `popularidad` y se ven en el panel.

**Buscador.** `/api/productos`: búsqueda en el servidor sin distinguir acentos y tolerante a errores de escritura,
filtros de categoría y precio, orden, paginación, caché de 60 s y límite de 60 búsquedas por minuto por IP.

**Pedidos.** Carrito → datos de entrega → página segura de Recurrente → el webhook marca el pedido como pagado
(la página de confirmación también lo verifica directamente con Recurrente). En **Pedidos** se ve cada producto
con su enlace original para comprarlo a CompraYa y el costo del proveedor.

## Desarrollo
```bash
npm install
cp .env.example .env.local   # completar
npm run dev                  # http://localhost:3000
npm test                     # precios, CSV y firma del webhook
npm run build
```

## Pendientes antes de publicar
- Permiso de CompraYa GT para revender sus productos y usar sus fotografías.
- Textos reales de Ericka (biografía, historia, valores) y sus fotografías.
- Confirmar con Ericka si el envío de Q30 cubre el envío que cobra CompraYa (Q25–Q29 según su sitio).
- Revisar que el límite de solicitudes en memoria sea suficiente; para un límite global usar Upstash Redis.
