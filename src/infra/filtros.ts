import type { EstabelecimentoProximo, FiltrosBusca } from '@/domain';

/**
 * "Barbeiro Surdo" e "Libras" são de tipos diferentes (profissional e barbearia), então se SOMAM:
 * exigir os dois ao mesmo tempo daria sempre vazio. "Bancada Visual" restringe a barbearias.
 */
export function aplicarFiltros(
  itens: EstabelecimentoProximo[],
  { apenasBarbeiroSurdo, apenasLibras, apenasBancadaVisual }: FiltrosBusca,
): EstabelecimentoProximo[] {
  return itens.filter((item) => {
    const porTipo =
      (!apenasBarbeiroSurdo && !apenasLibras) ||
      (apenasBarbeiroSurdo && item.tipo === 'profissional' && item.isDeafProfessional) ||
      (apenasLibras && item.tipo === 'barbearia' && item.librasSupport);
    const porBancada = !apenasBancadaVisual || (item.tipo === 'barbearia' && item.visualMenuActive);
    return porTipo && porBancada;
  });
}
