import type { Assinatura, SubscriptionTier } from './assinatura';
import type { Agendamento, NovoAgendamento, PedidoReserva } from './agendamento';
import type { Estabelecimento, EstabelecimentoProximo, FiltrosBusca, TipoEstabelecimento } from './barbearia';

/**
 * Contratos de acesso a dados. Todos assíncronos: a implementação real fala com `api/`
 * (rotas serverless), que fala com o Neon. O front NUNCA recebe credenciais de banco.
 */
export interface IBarbeariaRepository {
  /**
   * Busca por proximidade. A ordenação (Pro primeiro, depois menor distância)
   * é responsabilidade da implementação (função PostGIS `buscar_barbearias_proximas`),
   * não da UI.
   */
  buscarProximas(filtros: FiltrosBusca): Promise<EstabelecimentoProximo[]>;
  /** O `id` só é único dentro de cada tabela, por isso o `tipo` é obrigatório. */
  obterPorId(tipo: TipoEstabelecimento, id: string): Promise<Estabelecimento | undefined>;
}

export interface IAgendamentoRepository {
  listarDoCliente(clienteNome: string): Promise<Agendamento[]>;
  listarDaBarbearia(barbeariaId: string, data: string): Promise<Agendamento[]>;
  agendar(novo: NovoAgendamento): Promise<Agendamento>;
  cancelar(id: string): Promise<void>;
}

/** Reserva pelo cliente, sem login: só enxerga horários ocupados, nunca nomes. */
export interface IReservaRepository {
  horariosOcupados(barbeariaId: string, data: string): Promise<string[]>;
  /** Lança `HorarioOcupadoError` se o horário já foi reservado. */
  reservar(pedido: PedidoReserva): Promise<Agendamento>;
}

export interface IAssinaturaRepository {
  obter(barbeariaId: string): Promise<Assinatura>;
  alterarPlano(barbeariaId: string, tier: SubscriptionTier): Promise<Assinatura>;
}
