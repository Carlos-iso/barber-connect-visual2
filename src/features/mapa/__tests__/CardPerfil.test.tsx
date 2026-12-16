import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import type { BarbeariaProxima, EstabelecimentoProximo } from "@/domain";
import { CardPerfil } from "../CardPerfil";

const barbearia = (parcial: Partial<BarbeariaProxima>): BarbeariaProxima => ({
  tipo: "barbearia", id: "7", nome: "Teste", endereco: "Rua A", bairro: "Centro", cidade: "Mossoró",
  localizacao: { lat: 0, lng: 0 }, distanciaKm: 1.25, librasSupport: true, visualMenuActive: true,
  plano: "pro", whatsapp: "55 84 90000-0000", servicos: [],
  recursosAcessibilidade: { cadeiraRodas: true, ambienteTranquilo: false }, ...parcial,
});

const abrir = (item: EstabelecimentoProximo, onFechar = () => {}) =>
  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <CardPerfil item={item} referencia="de você" onFechar={onFechar} />
    </MemoryRouter>,
  );

describe("CardPerfil", () => {
  it("mostra nome, distância e só os selos ativos", () => {
    abrir(barbearia({}));
    expect(screen.getByRole("heading", { name: "Teste" })).toBeInTheDocument();
    expect(screen.getByText("1,3 km")).toBeInTheDocument();
    expect(screen.getByText("Libras")).toBeInTheDocument();
    expect(screen.getByText("Menu Visual")).toBeInTheDocument();
    expect(screen.getByText("Cadeira de rodas")).toBeInTheDocument();
    expect(screen.queryByText("Ambiente tranquilo")).not.toBeInTheDocument();
  });

  it("barbearia Pro tem agendamento e WhatsApp", () => {
    abrir(barbearia({}));
    expect(screen.getByRole("link", { name: "Agendar" })).toHaveAttribute("href", "/agendamento?barbearia=7");
    expect(screen.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", "https://wa.me/5584900000000");
  });

  it("barbearia Free não exibe WhatsApp, mesmo com número cadastrado", () => {
    abrir(barbearia({ plano: "free" }));
    expect(screen.getByRole("link", { name: "Agendar" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "WhatsApp" })).not.toBeInTheDocument();
  });

  it("profissional não tem botões de contato", () => {
    abrir({ tipo: "profissional", id: "1", nome: "Rafael", localizacao: { lat: 0, lng: 0 }, distanciaKm: 2, isDeafProfessional: true });
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("fecha pelo botão", () => {
    const onFechar = vi.fn();
    abrir(barbearia({}), onFechar);
    fireEvent.click(screen.getByRole("button", { name: "Fechar" }));
    expect(onFechar).toHaveBeenCalledOnce();
  });
});
