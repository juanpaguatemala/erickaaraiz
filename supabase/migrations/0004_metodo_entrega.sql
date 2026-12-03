-- =====================================================================
-- Métodos de entrega: recoger en zona 13, Forza o Cargo Expreso
-- La dirección ya no es obligatoria cuando la clienta recoge.
-- =====================================================================
alter table public.orders add column if not exists delivery_method text not null default 'forza';
alter table public.orders drop constraint if exists orders_delivery_method_check;
alter table public.orders add constraint orders_delivery_method_check
  check (delivery_method in ('recoger','forza','cargo'));
alter table public.orders alter column address drop not null;
alter table public.orders alter column department drop not null;
alter table public.orders alter column municipality drop not null;
