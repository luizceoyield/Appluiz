export type StatusReserva = 'agendada' | 'concluida' | 'cancelada';

export interface Motorista {
  id: string;
  nome: string;
  cargo: string;
  telefone: string | null;
  ativo: boolean;
  criado_em: string;
}

export interface Veiculo {
  id: string;
  placa: string;
  modelo: string;
  marca: string | null;
  ano: number | null;
  cor: string;
  ativo: boolean;
  /** Excluído com as reservas mantidas: some das listas, mas o histórico ainda mostra o nome. */
  excluido_em?: string | null;
  criado_em: string;
}

export interface Reserva {
  id: string;
  veiculo_id: string;
  motorista_id: string;
  inicio: string;
  fim: string;
  destino: string | null;
  finalidade: string | null;
  status: StatusReserva;
  concluida_em: string | null;
  cancelada_em: string | null;
  criado_em: string;
}
