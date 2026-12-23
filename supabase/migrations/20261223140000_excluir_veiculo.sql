-- Excluir carro com escolha: manter ou excluir as reservas dele. Não altera nenhum registro existente.

-- "Manter agendas": o carro recebe a data de exclusão e some das listas; as reservas continuam.
alter table public.veiculos add column if not exists excluido_em timestamptz;

-- A placa de um carro excluído pode ser cadastrada de novo.
drop index if exists public.veiculos_placa_unica;
create unique index veiculos_placa_unica on public.veiculos (upper(placa)) where excluido_em is null;

-- Apagar de vez só pela função abaixo, nunca direto na tabela (o apagamento direto levava as reservas junto, sem aviso).
drop policy if exists "logados excluem veiculos" on public.veiculos;

-- "Excluir agendas": apaga o carro e as reservas dele. Só apaga se a quantidade for a mesma que a pessoa viu e confirmou.
create or replace function public.excluir_veiculo_e_reservas(p_veiculo uuid, p_reservas integer)
returns void language plpgsql security definer set search_path = '' as $$
declare
  total integer;
begin
  if auth.uid() is null then
    raise exception 'Entre na sua conta para excluir.' using errcode = '42501';
  end if;
  perform 1 from public.veiculos where id = p_veiculo for update;
  if not found then
    raise exception 'Este carro já foi excluído.';
  end if;
  select count(*) into total from public.reservas where veiculo_id = p_veiculo;
  if total is distinct from p_reservas then
    raise exception 'As reservas deste carro mudaram. Confira de novo antes de excluir.';
  end if;
  delete from public.reservas where veiculo_id = p_veiculo;
  delete from public.veiculos where id = p_veiculo;
end;
$$;
revoke all on function public.excluir_veiculo_e_reservas(uuid, integer) from public, anon;
grant execute on function public.excluir_veiculo_e_reservas(uuid, integer) to authenticated;
