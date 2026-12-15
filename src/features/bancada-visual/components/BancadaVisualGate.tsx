import type { ReactNode } from 'react';
import type { Assinatura } from '@/domain';
import { useBancadaVisualLiberada } from '../useBancadaVisualLiberada';

interface BancadaVisualGateProps {
  assinatura?: Pick<Assinatura, 'tier'> | null;
  /** Tela de bloqueio (o paywall em si é de outra feature). Há um aviso simples como padrão. */
  bloqueio?: ReactNode;
  children: ReactNode;
}

/** Mostra a Bancada Visual só para o plano Pro; Free vê a tela de bloqueio. */
export function BancadaVisualGate({ assinatura, bloqueio, children }: BancadaVisualGateProps) {
  const { liberada } = useBancadaVisualLiberada(assinatura);
  if (liberada) return <>{children}</>;
  return (
    <>
      {bloqueio ?? (
        <main role="alert" className="min-h-screen flex items-center justify-center p-6 bg-slate-50 text-slate-950">
          <p className="text-lg font-bold text-center">A Bancada Visual é um recurso do plano Pro.</p>
        </main>
      )}
    </>
  );
}
