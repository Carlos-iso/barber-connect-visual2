import type { Barbearia, EstabelecimentoProximo, RecursosAcessibilidade } from '@/domain';

/** Linha devolvida pela API. `bigint` e `numeric` do Postgres chegam como texto. */
export interface LinhaEstabelecimento {
  tipo?: 'barbearia' | 'profissional';
  id: string | number;
  nome: string;
  latitude: number;
  longitude: number;
  plano: 'free' | 'pro' | null;
  libras_support: boolean;
  visual_menu_active: boolean;
  is_deaf_professional?: boolean;
  whatsapp: string | null;
  endereco: string | null;
  bairro: string | null;
  cidade: string | null;
  horario_funcionamento: string | null;
  distancia_km?: number;
  avaliacao?: string | number | null;
  bio?: string | null;
  recursos_acessibilidade?: RecursosAcessibilidade | null;
  servicos?: { id: string | number; nome: string; preco: string | number; duracao_min: number }[];
}

export function paraBarbearia(linha: LinhaEstabelecimento): Barbearia {
  return {
    tipo: 'barbearia',
    id: String(linha.id),
    nome: linha.nome,
    endereco: linha.endereco ?? '',
    bairro: linha.bairro ?? '',
    cidade: linha.cidade ?? '',
    localizacao: { lat: linha.latitude, lng: linha.longitude },
    librasSupport: linha.libras_support,
    visualMenuActive: linha.visual_menu_active,
    plano: linha.plano ?? 'free',
    whatsapp: linha.whatsapp ?? undefined,
    horarioFuncionamento: linha.horario_funcionamento ?? undefined,
    avaliacao: linha.avaliacao == null ? undefined : Number(linha.avaliacao),
    bio: linha.bio ?? undefined,
    recursosAcessibilidade: linha.recursos_acessibilidade ?? undefined,
    servicos: (linha.servicos ?? []).map((s) => ({
      id: String(s.id),
      nome: s.nome,
      preco: Number(s.preco),
      duracaoMin: s.duracao_min,
    })),
  };
}

export function paraProximo(linha: LinhaEstabelecimento): EstabelecimentoProximo {
  const distanciaKm = linha.distancia_km ?? 0;
  if (linha.tipo === 'profissional') {
    return {
      tipo: 'profissional',
      id: String(linha.id),
      nome: linha.nome,
      localizacao: { lat: linha.latitude, lng: linha.longitude },
      isDeafProfessional: linha.is_deaf_professional ?? false,
      distanciaKm,
    };
  }
  return { ...paraBarbearia(linha), distanciaKm };
}
