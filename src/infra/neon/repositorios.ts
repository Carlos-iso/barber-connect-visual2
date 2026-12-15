import { HorarioOcupadoError, type IBarbeariaRepository, type IReservaRepository } from '@/domain';
import { aplicarFiltros } from '../filtros';
import { paraBarbearia, paraProximo, type LinhaEstabelecimento } from './mapeamento';

async function ler<T>(resposta: Response): Promise<T> {
  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok || corpo === null) {
    throw new Error(corpo?.erro ?? 'Não foi possível falar com o servidor.');
  }
  return corpo as T;
}

export const barbeariaRepositoryNeon: IBarbeariaRepository = {
  async buscarProximas(filtros) {
    const params = new URLSearchParams({
      lat: String(filtros.origem.lat),
      lng: String(filtros.origem.lng),
      raio_km: String(filtros.raioKm),
    });
    const linhas = await ler<LinhaEstabelecimento[]>(await fetch(`/api/barbearias/proximas?${params}`));
    return aplicarFiltros(linhas.map(paraProximo), filtros);
  },

  async obterPorId(tipo, id) {
    // O MVP só tem página de perfil para barbearias.
    if (tipo !== 'barbearia') return undefined;
    const resposta = await fetch(`/api/barbearias/perfil?id=${encodeURIComponent(id)}`);
    if (resposta.status === 404 || resposta.status === 400) return undefined;
    return paraBarbearia(await ler<LinhaEstabelecimento>(resposta));
  },
};

export const reservaRepositoryNeon: IReservaRepository = {
  async horariosOcupados(barbeariaId, data) {
    const params = new URLSearchParams({ barbeariaId, data });
    const corpo = await ler<{ horarios: string[] }>(await fetch(`/api/agendamentos?${params}`));
    return corpo.horarios;
  },

  async reservar(pedido) {
    const resposta = await fetch('/api/agendamentos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pedido),
    });
    if (resposta.status === 409) throw new HorarioOcupadoError();
    return ler(resposta);
  },
};
