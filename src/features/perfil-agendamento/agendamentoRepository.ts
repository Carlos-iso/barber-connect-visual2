
import type {
  Agendamento,
  IAgendamentoRepository,
  NovoAgendamento,
} from "@/domain";

const STORAGE_KEY = "barber-connect-agendamentos";

function lerAgendamentos(): Agendamento[] {
  try {
    const conteudo = localStorage.getItem(STORAGE_KEY);

    if (!conteudo) return [];

    const dados: unknown = JSON.parse(conteudo);

    return Array.isArray(dados) ? (dados as Agendamento[]) : [];
  } catch {
    return [];
  }
}

function salvarAgendamentos(agendamentos: Agendamento[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(agendamentos));
}

export const agendamentoRepository: IAgendamentoRepository = {
  async listarDoCliente(clienteNome: string) {
    const nome = clienteNome.trim().toLocaleLowerCase("pt-BR");

    return lerAgendamentos()
      .filter(
        (item) =>
          item.clienteNome.trim().toLocaleLowerCase("pt-BR") === nome,
      )
      .sort(
        (a, b) =>
          a.data.localeCompare(b.data) ||
          a.horario.localeCompare(b.horario),
      );
  },

  async listarDaBarbearia(barbeariaId: string, data: string) {
    return lerAgendamentos()
      .filter(
        (item) =>
          item.barbeariaId === barbeariaId && item.data === data,
      )
      .sort((a, b) => a.horario.localeCompare(b.horario));
  },

  async agendar(novo: NovoAgendamento) {
    const agendamentos = lerAgendamentos();

    const horarioOcupado = agendamentos.some(
      (item) =>
        item.barbeariaId === novo.barbeariaId &&
        item.data === novo.data &&
        item.horario === novo.horario,
    );

    if (horarioOcupado) {
      throw new Error("Esse horário já está reservado. Escolha outro.");
    }

    const agendamento: Agendamento = {
      ...novo,
      id: crypto.randomUUID(),
      criadoEm: new Date().toISOString(),
    };

    salvarAgendamentos([...agendamentos, agendamento]);

    return agendamento;
  },

  async cancelar(id: string) {
    const agendamentos = lerAgendamentos();

    salvarAgendamentos(
      agendamentos.filter((item) => item.id !== id),
    );
  },
};
