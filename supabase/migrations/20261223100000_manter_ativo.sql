-- Mantém o projeto ativo no plano gratuito do Supabase.
-- A Vercel chama esta função uma vez por dia (api/manter-ativo.mjs).
-- Ela lê a tabela por dentro e devolve só "true": nenhum dado sai do banco.
create or replace function public.manter_ativo()
returns boolean language sql volatile security definer set search_path = '' as $$
  select count(*) >= 0 from public.reservas;
$$;
revoke all on function public.manter_ativo() from public;
grant execute on function public.manter_ativo() to anon;
