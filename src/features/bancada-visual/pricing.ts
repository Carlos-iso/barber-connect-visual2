import type { CalculoCorte, ICalculadoraCorte, ItemDetalhado } from '@/domain';
import { nomeDoCorte } from './catalogo';
import type {
  AcabamentoPezinho, AlturaTopo, BancadaSelection, BarbaOpcao, SobrancelhaEstilo,
  PenteLaterais,
} from './types';

export interface OpcaoMeta<T extends string> {
  id: T;
  titulo: string;
  subtitulo: string;
  preco: number; // R$
  tempoMin: number;
}

/**
 * Preços/tempos, pente e pezinho: copiados do exemplo de Alamo
 * (CalculadoraCorteService). Barba e sobrancelha: veja os avisos de valores
 * ESTIMADOS nas tabelas abaixo. Edite aqui para ajustar a tabela.
 */
export const ALTURAS_TOPO: OpcaoMeta<AlturaTopo>[] = [
  { id: 'baixo', titulo: 'Baixo', subtitulo: 'Bem curto e prático', preco: 0, tempoMin: 0 },
  { id: 'medio', titulo: 'Médio', subtitulo: 'Equilíbrio para pentear', preco: 0, tempoMin: 0 },
  { id: 'alto', titulo: 'Alto', subtitulo: 'Volume preservado no topo', preco: 5, tempoMin: 5 },
];

export const PENTES_LATERAIS: OpcaoMeta<PenteLaterais>[] = [
  { id: 'pente0', titulo: 'Pente 0 / Navalhado', subtitulo: 'Rente à pele (zero)', preco: 5, tempoMin: 5 },
  { id: 'pente1', titulo: 'Pente 1 (3 mm)', subtitulo: 'Curto marcado', preco: 0, tempoMin: 0 },
  { id: 'pente2', titulo: 'Pente 2 (6 mm)', subtitulo: 'Médio confortável', preco: 0, tempoMin: 0 },
  { id: 'pente3', titulo: 'Pente 3 (9 mm)', subtitulo: 'Mais cheio nas laterais', preco: 0, tempoMin: 0 },
];

export const ACABAMENTOS_PEZINHO: OpcaoMeta<AcabamentoPezinho>[] = [
  { id: 'natural', titulo: 'Natural', subtitulo: 'Contorno suave sem marcar', preco: 0, tempoMin: 0 },
  { id: 'marcado', titulo: 'Marcado / Quadrado', subtitulo: 'Linhas retas na navalha', preco: 5, tempoMin: 5 },
  { id: 'disfarcado', titulo: 'Disfarçado', subtitulo: 'Leve degradê na nuca', preco: 5, tempoMin: 5 },
];

export const BARBA_OPCOES: OpcaoMeta<BarbaOpcao>[] = [
  { id: 'sem_barba', titulo: 'Limpa', subtitulo: 'Rosto completamente liso', preco: 0, tempoMin: 0 },
  // "Por Fazer" usa o valor de "Aparar / Alinhar" e "Barba Cheia" o de "Barba Completa" do exemplo de Alamo.
  { id: 'por_fazer', titulo: 'Por Fazer', subtitulo: 'Barba curta e rente', preco: 20, tempoMin: 15 },
  // ⚠️ Cavanhaque, Desenhada e Degradê: valores ESTIMADOS, confirmar com o Alamo.
  { id: 'cavanhaque', titulo: 'Cavanhaque', subtitulo: 'Apenas queixo e bigode', preco: 20, tempoMin: 15 },
  { id: 'desenhada', titulo: 'Desenhada', subtitulo: 'Contornos bem definidos', preco: 30, tempoMin: 25 },
  { id: 'degrade', titulo: 'Degradê', subtitulo: 'Transição suave do cabelo', preco: 30, tempoMin: 25 },
  { id: 'barba_completa', titulo: 'Barba Cheia', subtitulo: 'Barba completa e volumosa', preco: 35, tempoMin: 25 },
];

/** Foto de cada opção de barba (public/images/barba/<id>.jpg) e da sobrancelha. */
export const fotoBarba = (id: BarbaOpcao) => `/images/barba/${id}.jpg`;
export const fotoSobrancelha = (id: SobrancelhaEstilo) => `/images/sobrancelha/${id}.jpg`;

/** Sobrancelha (extra opcional): valor do exemplo de Alamo (R$ 15 / 10 min) para todos os estilos. */
export const SOBRANCELHA_OPCOES: OpcaoMeta<SobrancelhaEstilo>[] = [
  { id: 'natural', titulo: 'Natural', subtitulo: 'Formato natural, sem grandes alterações', preco: 15, tempoMin: 10 },
  { id: 'arqueada', titulo: 'Arqueada', subtitulo: 'Arco suave que valoriza o olhar', preco: 15, tempoMin: 10 },
  { id: 'reta', titulo: 'Reta', subtitulo: 'Linha reta, transmite um olhar forte', preco: 15, tempoMin: 10 },
  { id: 'caida', titulo: 'Caída', subtitulo: 'Com leve inclinação para baixo', preco: 15, tempoMin: 10 },
  { id: 'alta', titulo: 'Alta', subtitulo: 'Arco marcado, destaca o olhar', preco: 15, tempoMin: 10 },
  // ⚠️ Com Risca: valor ESTIMADO, confirmar com o Alamo.
  { id: 'com_risca', titulo: 'Com Risca', subtitulo: 'Sobrancelha com detalhe de corte', preco: 20, tempoMin: 15 },
];

/**
 * Base do topo por estilo do catálogo da feature (catalogo.ts).
 * ⚠️ O exemplo de Alamo só tem 4 estilos (social 35/30, degradê 45/40, militar 30/20,
 * surfista 40/35). Mapeei: fade=degradê, social=social, buzz/crew=militar; undercut e
 * pompadour são ESTIMATIVAS minhas — confirmar com Alamo.
 */
export const ESTILO_BASE: Record<string, { preco: number; tempoMin: number }> = {
  fade: { preco: 45, tempoMin: 40 },
  social: { preco: 35, tempoMin: 30 },
  buzz: { preco: 30, tempoMin: 20 },
  crew: { preco: 30, tempoMin: 20 },
  undercut: { preco: 45, tempoMin: 40 }, // estimado
  pompadour: { preco: 40, tempoMin: 35 }, // estimado
};
export const ESTILO_FALLBACK = { preco: 35, tempoMin: 30 };

const find = <T extends string>(list: OpcaoMeta<T>[], id: T, fallback: number) =>
  list.find((o) => o.id === id) ?? list[fallback];

/** Texto de preço/tempo adicional: "+ R$ 5,00 · +5 min" ou "Incluso". */
export const textoAdicional = (preco: number, tempoMin: number, semCusto = 'Incluso') =>
  preco > 0 ? `+ ${formatarMoeda(preco)} · +${tempoMin} min` : semCusto;

export const formatarMoeda = (v: number) => `R$ ${v.toFixed(2).replace('.', ',')}`;
export const formatarTempo = (min: number) => {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60), m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
};

export function calcular(sel: BancadaSelection, nomeEstilo: (id: string) => string = (id) => id): CalculoCorte {
  const estilo = ESTILO_BASE[sel.estiloTopoId] ?? ESTILO_FALLBACK;
  const altura = find(ALTURAS_TOPO, sel.alturaTopo, 1);
  const pente = find(PENTES_LATERAIS, sel.penteLaterais, 1);
  const pezinho = find(ACABAMENTOS_PEZINHO, sel.acabamentoPezinho, 0);
  const barba = find(BARBA_OPCOES, sel.barba, 0);

  const itensDetalhados: ItemDetalhado[] = [
    {
      categoria: 'Topo e Estilo',
      rotulo: `${nomeEstilo(sel.estiloTopoId)} · Altura ${altura.titulo}`,
      precoAdicional: estilo.preco + altura.preco,
      tempoAdicionalMin: estilo.tempoMin + altura.tempoMin,
    },
    { categoria: 'Laterais', rotulo: pente.titulo, precoAdicional: pente.preco, tempoAdicionalMin: pente.tempoMin },
    { categoria: 'Acabamento (Pezinho)', rotulo: pezinho.titulo, precoAdicional: pezinho.preco, tempoAdicionalMin: pezinho.tempoMin },
    { categoria: 'Barba', rotulo: barba.titulo, precoAdicional: barba.preco, tempoAdicionalMin: barba.tempoMin },
  ];
  const sobrancelha = sel.sobrancelha ? SOBRANCELHA_OPCOES.find((o) => o.id === sel.sobrancelha) : undefined;
  if (sobrancelha) {
    itensDetalhados.push({
      categoria: 'Extra',
      rotulo: `Sobrancelha ${sobrancelha.titulo}`,
      precoAdicional: sobrancelha.preco,
      tempoAdicionalMin: sobrancelha.tempoMin,
    });
  }
  return {
    valorTotal: itensDetalhados.reduce((s, i) => s + i.precoAdicional, 0),
    tempoEstimadoMin: itensDetalhados.reduce((s, i) => s + i.tempoAdicionalMin, 0),
    itensDetalhados,
  };
}

/** Calculadora da Bancada Visual, no formato do contrato de domínio (`ICalculadoraCorte`). */
export const calculadoraBancada: ICalculadoraCorte<BancadaSelection> = {
  calcular: (selecao) => calcular(selecao, nomeDoCorte),
};
