import { describe, it, expect } from 'vitest';
import { renderHook, render, screen } from '@testing-library/react';
import { useBancadaVisualLiberada, avaliarAcessoBancadaVisual } from '../useBancadaVisualLiberada';
import { BancadaVisualGate } from '../components/BancadaVisualGate';
import type { Assinatura } from '@/domain';

const free: Assinatura = { barbeariaId: 'b1', tier: 'free' };
const pro: Assinatura = { barbeariaId: 'b1', tier: 'pro', inicioEm: '2026-12-01T00:00:00Z', expiraEm: '2027-12-01T00:00:00Z' };

describe('gancho Free/Pro da Bancada Visual', () => {
  it('Free: bloqueada', () => {
    const { result } = renderHook(() => useBancadaVisualLiberada(free));
    expect(result.current).toEqual({ liberada: false, tier: 'free' });
  });
  it('Pro: liberada', () => {
    const { result } = renderHook(() => useBancadaVisualLiberada(pro));
    expect(result.current).toEqual({ liberada: true, tier: 'pro' });
  });
  it('sem assinatura: trata como Free', () => {
    expect(avaliarAcessoBancadaVisual(undefined).liberada).toBe(false);
    expect(avaliarAcessoBancadaVisual(null).tier).toBe('free');
  });
  it('Gate: Free vê o bloqueio e Pro vê a Bancada', () => {
    const { unmount } = render(<BancadaVisualGate assinatura={free} bloqueio={<p>Tela de venda</p>}><p>Bancada</p></BancadaVisualGate>);
    expect(screen.getByText('Tela de venda')).toBeTruthy();
    expect(screen.queryByText('Bancada')).toBeNull();
    unmount();
    render(<BancadaVisualGate assinatura={pro} bloqueio={<p>Tela de venda</p>}><p>Bancada</p></BancadaVisualGate>);
    expect(screen.getByText('Bancada')).toBeTruthy();
    expect(screen.queryByText('Tela de venda')).toBeNull();
  });
  it('Gate: Free sem tela própria mostra o aviso padrão', () => {
    render(<BancadaVisualGate assinatura={free}><p>Bancada</p></BancadaVisualGate>);
    expect(screen.getByRole('alert').textContent).toContain('plano Pro');
  });
});
