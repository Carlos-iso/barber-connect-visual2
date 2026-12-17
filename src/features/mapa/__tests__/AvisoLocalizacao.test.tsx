import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AvisoLocalizacao } from "../AvisoLocalizacao";
import { LOCALIZACAO_PADRAO, type EstadoLocalizacao } from "../useLocalizacao";

const fallback = (motivo: "negada" | "indisponivel" | "sem-suporte" | "insegura"): EstadoLocalizacao => ({
  status: "fallback",
  coords: LOCALIZACAO_PADRAO,
  motivo,
});

describe("AvisoLocalizacao", () => {
  it("não aparece quando a localização foi obtida", () => {
    const { container } = render(
      <AvisoLocalizacao estado={{ status: "usuario", coords: LOCALIZACAO_PADRAO }} onTentar={() => {}} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("quando bloqueada, orienta a liberar e oferece tentar de novo", () => {
    const onTentar = vi.fn();
    render(<AvisoLocalizacao estado={fallback("negada")} onTentar={onTentar} />);
    expect(screen.getByText(/permita a localização/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Usar minha localização" }));
    expect(onTentar).toHaveBeenCalledOnce();
  });

  it.each(["insegura", "sem-suporte"] as const)("%s não oferece o botão, pois tentar não resolve", (motivo) => {
    render(<AvisoLocalizacao estado={fallback(motivo)} onTentar={() => {}} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("explica o https", () => {
    render(<AvisoLocalizacao estado={fallback("insegura")} onTentar={() => {}} />);
    expect(screen.getByText(/páginas seguras \(https\)/)).toBeInTheDocument();
  });
});
