-- =====================================================================
-- POS Cobros: links de pago de Recurrente generados desde el panel
-- =====================================================================

create table if not exists public.payment_links (
  id uuid primary key default gen_random_uuid(),
  concept text not null,
  amount numeric(12,2) not null check (amount >= 5),
  customer_name text,
  customer_phone text,
  note text,
  status text not null default 'pendiente'
    check (status in ('pendiente','pagado','fallido','cancelado')),
  recurrente_checkout_id text unique,
  checkout_url text,
  recurrente_payment_id text,
  created_by text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists payment_links_created_idx on public.payment_links (created_at desc);

alter table public.payment_links enable row level security;

drop policy if exists "admin all payment links" on public.payment_links;
create policy "admin all payment links" on public.payment_links
  for all using (public.is_admin()) with check (public.is_admin());
