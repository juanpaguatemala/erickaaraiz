-- =====================================================================
-- Semilla Mía: pedidos de la segunda tienda y recargo por pago con tarjeta
-- =====================================================================
alter table public.orders add column if not exists store text not null default 'ericka';
alter table public.orders drop constraint if exists orders_store_check;
alter table public.orders add constraint orders_store_check check (store in ('ericka','semilla'));
alter table public.orders add column if not exists surcharge numeric(12,2) not null default 0
  check (surcharge >= 0);
