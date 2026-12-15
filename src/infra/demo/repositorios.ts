import {
  HorarioOcupadoError,
  type Agendamento,
  type Barbearia,
  type Coordenadas,
  type EstabelecimentoProximo,
  type IBarbeariaRepository,
  type IReservaRepository,
} from '@/domain';
import { aplicarFiltros } from '../filtros';
import dados from './dados.json';

const servicos = dados.servicos.map((s, i) => ({ ...s, id: String(i + 1) }));

const barbearias: Barbearia[] = dados.barbearias.map((b, i) => {
  const pro = b.plano === 'pro';
  return {
    tipo: 'barbearia',
    id: String(i + 1),
    nome: b.nome,
    endereco: b.endereco,
    bairro: b.bairro,
    cidade: 'Mossoró',
    localizacao: { lat: b.lat, lng: b.lng },
    librasSupport: b.libras,
    visualMenuActive: b.menuVisual && pro,
    plano: pro ? 'pro' : 'free',
    whatsapp: pro ? b.whatsapp : undefined,
    horarioFuncionamento: b.horario,
    avaliacao: b.avaliacao,
    bio: b.bio,
    recursosAcessibilidade: b.recursos,
    servicos,
  };
});

function distanciaKm(a: Coordenadas, b: Coordenadas): number {
  const rad = (g: number) => (g * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)) * 100) / 100;
}

export const barbeariaRepositoryDemo: IBarbeariaRepository = {
  async buscarProximas(filtros) {
    const todos: EstabelecimentoProximo[] = [
      ...barbearias.map((b) => ({ ...b, distanciaKm: distanciaKm(filtros.origem, b.localizacao) })),
      ...dados.profissionais.map((p, i) => ({
        tipo: 'profissional' as const,
        id: String(i + 1),
        nome: p.nome,
        localizacao: { lat: p.lat, lng: p.lng },
        isDeafProfessional: p.surdo,
        distanciaKm: distanciaKm(filtros.origem, p),
      })),
    ];
    const ehPro = (e: EstabelecimentoProximo) => Number(e.tipo === 'barbearia' && e.plano === 'pro');
    const noRaio = todos
      .filter((e) => e.distanciaKm <= filtros.raioKm)
      .sort((a, b) => ehPro(b) - ehPro(a) || a.distanciaKm - b.distanciaKm);
    return aplicarFiltros(noRaio, filtros);
  },

  async obterPorId(tipo, id) {
    return tipo === 'barbearia' ? barbearias.find((b) => b.id === id) : undefined;
  },
};

const CHAVE = 'barber-connect-agendamentos';

function lerAgendamentos(): Agendamento[] {
  try {
    const salvos: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? '[]');
    return Array.isArray(salvos) ? (salvos as Agendamento[]) : [];
  } catch {
    return [];
  }
}

export const reservaRepositoryDemo: IReservaRepository = {
  async horariosOcupados(barbeariaId, data) {
    return lerAgendamentos()
      .filter((a) => a.barbeariaId === barbeariaId && a.data === data)
      .map((a) => a.horario);
  },

  async reservar(pedido) {
    const barbearia = barbearias.find((b) => b.id === pedido.barbeariaId);
    const servico = barbearia?.servicos.find((s) => s.id === pedido.servicoId);
    if (!barbearia || !servico) throw new Error('Serviço não encontrado nessa barbearia');
    if ((await this.horariosOcupados(pedido.barbeariaId, pedido.data)).includes(pedido.horario)) {
      throw new HorarioOcupadoError();
    }
    const agendamento: Agendamento = {
      ...pedido,
      id: crypto.randomUUID(),
      barbeariaNome: barbearia.nome,
      servico: servico.nome,
      preco: servico.preco,
      criadoEm: new Date().toISOString(),
    };
    localStorage.setItem(CHAVE, JSON.stringify([...lerAgendamentos(), agendamento]));
    return agendamento;
  },
};
