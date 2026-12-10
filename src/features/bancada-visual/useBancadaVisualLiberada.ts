import { podeUsarBancadaVisual, type Assinatura, type SubscriptionTier } from '@/domain';

export interface AcessoBancadaVisual {
  /** `true` quando o plano libera a Bancada Visual (Pro). */
  liberada: boolean;
  tier: SubscriptionTier;
}

/**
 * Decide se a Bancada Visual está liberada para a assinatura informada.
 * Sem consulta ao banco: a assinatura vem por parâmetro (ou mock, nos testes).
 * Sem assinatura = plano Free = bloqueada.
 */
export function avaliarAcessoBancadaVisual(assinatura?: Pick<Assinatura, 'tier'> | null): AcessoBancadaVisual {
  const tier: SubscriptionTier = assinatura?.tier ?? 'free';
  return { liberada: podeUsarBancadaVisual(tier), tier };
}

/** Gancho de bloqueio Free/Pro. A tela de venda do Pro é de `src/features/assinatura/`. */
export function useBancadaVisualLiberada(assinatura?: Pick<Assinatura, 'tier'> | null): AcessoBancadaVisual {
  return avaliarAcessoBancadaVisual(assinatura);
}
