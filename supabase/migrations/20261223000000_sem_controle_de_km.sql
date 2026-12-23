-- O app deixou de controlar KM: uma reserva pode ser concluída sem informar KM.
-- Não apaga nada. As colunas e os KM já registrados continuam no banco.
alter table public.reservas drop constraint if exists reservas_concluida_tem_km;

-- Usadas pelo app para guardar as versões anteriores de cada registro.
alter table public.veiculos   add column if not exists historico jsonb not null default '[]'::jsonb;
alter table public.motoristas add column if not exists historico jsonb not null default '[]'::jsonb;
alter table public.reservas   add column if not exists historico jsonb not null default '[]'::jsonb;
alter table public.veiculos   add column if not exists atualizado_em timestamptz not null default now();
alter table public.motoristas add column if not exists atualizado_em timestamptz not null default now();
alter table public.reservas   add column if not exists atualizado_em timestamptz not null default now();
