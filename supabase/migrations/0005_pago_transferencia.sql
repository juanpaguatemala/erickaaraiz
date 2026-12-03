-- =====================================================================
-- Pago por transferencia bancaria (con descuento)
-- =====================================================================
alter table public.orders add column if not exists payment_method text not null default 'tarjeta';
alter table public.orders drop constraint if exists orders_payment_method_check;
alter table public.orders add constraint orders_payment_method_check
  check (payment_method in ('tarjeta','transferencia'));
alter table public.orders add column if not exists discount numeric(12,2) not null default 0
  check (discount >= 0);
