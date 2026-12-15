import type { SubscriptionTier } from './assinatura';

export interface Coordenadas {
  lat: number;
  lng: number;
}

/** Raios de busca oferecidos no filtro (km). */
export type RaioKm = 5 | 10 | 20;

export interface ServicoBarbearia {
  id: string;
  nome: string;
  preco: number; // R$
  duracaoMin: number;
}

/**
 * Modelo de dados: DUAS tabelas no Neon (decisão do Álamo em 09/12/2026, issue #14):
 * `barbearias` e `profissionais` (ver `db/migrations/0001_postgis_flags.sql`).
 * O campo `tipo` diferencia os dois e é o que o mapa usa para desenhar pins diferentes.
 * Os `id` vêm de tabelas distintas e podem se repetir: sempre identifique por `tipo` + `id`.
 */
export type TipoEstabelecimento = 'barbearia' | 'profissional';

export interface RecursosAcessibilidade {
  libras?: boolean;
  cadeiraRodas?: boolean;
  comunicacaoEscrita?: boolean;
  ambienteTranquilo?: boolean;
  atendimentoNeurodivergentes?: boolean;
}

/** Barbearia (estabelecimento). Plano, WhatsApp, Libras e Bancada Visual pertencem a ela. */
export interface Barbearia {
  tipo: 'barbearia';
  id: string;
  nome: string;
  endereco: string;
  bairro: string;
  cidade: string;
  localizacao: Coordenadas;
  /** Barbearia inclusiva (atende clientes surdos em Libras). */
  librasSupport: boolean;
  /** Menu visual (Bancada Visual) ativo na cadeira. */
  visualMenuActive: boolean;
  plano: SubscriptionTier;
  whatsapp?: string;
  horarioFuncionamento?: string;
  avaliacao?: number;
  bio?: string;
  servicos: ServicoBarbearia[];
  recursosAcessibilidade?: RecursosAcessibilidade;
}

/** Profissional autônomo. Não tem plano nem WhatsApp: esses dados são da barbearia. */
export interface Profissional {
  tipo: 'profissional';
  id: string;
  nome: string;
  localizacao: Coordenadas;
  /** Barbeiro surdo (atende clientes ouvintes pela Bancada Visual). */
  isDeafProfessional: boolean;
}

export type Estabelecimento = Barbearia | Profissional;

/** Resultado da busca por proximidade: o item + distância calculada no banco (PostGIS). */
export type BarbeariaProxima = Barbearia & { distanciaKm: number };
export type ProfissionalProximo = Profissional & { distanciaKm: number };
export type EstabelecimentoProximo = BarbeariaProxima | ProfissionalProximo;

export interface FiltrosBusca {
  origem: Coordenadas;
  raioKm: RaioKm;
  /** Só profissionais surdos (filtra `profissionais`). */
  apenasBarbeiroSurdo?: boolean;
  /** Só barbearias com Libras (filtra `barbearias`). */
  apenasLibras?: boolean;
  /** Só barbearias com a Bancada Visual ativa (filtra `barbearias`). */
  apenasBancadaVisual?: boolean;
}
