import { describe, expect, it } from "vitest";
import type { Barbearia, Profissional } from "@/domain";
import { ehPro, iconeDoPin, tipoDoPin } from "../pins";

const localizacao = { lat: 0, lng: 0 };
const barbearia = (parcial: Partial<Barbearia>): Barbearia => ({
  tipo: "barbearia", id: "1", nome: "B", endereco: "", bairro: "", cidade: "", localizacao,
  librasSupport: false, visualMenuActive: false, plano: "free", servicos: [], ...parcial,
});
const profissional = (surdo: boolean): Profissional => ({
  tipo: "profissional", id: "1", nome: "P", localizacao, isDeafProfessional: surdo,
});

describe("pins do mapa", () => {
  it.each([
    [profissional(true), "barbeiro-surdo"],
    [profissional(false), "profissional"],
    [barbearia({ librasSupport: true }), "barbearia-libras"],
    [barbearia({}), "barbearia"],
  ])("classifica %o como %s", (item, esperado) => {
    expect(tipoDoPin(item)).toBe(esperado);
  });

  it("só barbearia com plano pro é destacada", () => {
    expect(ehPro(barbearia({ plano: "pro" }))).toBe(true);
    expect(ehPro(barbearia({}))).toBe(false);
    expect(ehPro(profissional(true))).toBe(false);
  });

  it("o pin pro é maior e tem destaque", () => {
    const pro = iconeDoPin("barbearia-libras", true);
    const free = iconeDoPin("barbearia-libras", false);
    expect(pro.options.iconSize).toEqual([46, 46]);
    expect(free.options.iconSize).toEqual([36, 36]);
    expect(pro.options.html).toContain("border-amber-400");
    expect(free.options.html).not.toContain("amber");
  });
});
