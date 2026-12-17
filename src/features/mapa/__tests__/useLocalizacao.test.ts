import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LOCALIZACAO_PADRAO, useLocalizacao } from "../useLocalizacao";

const simular = (getCurrentPosition: unknown) =>
  Object.defineProperty(navigator, "geolocation", {
    configurable: true,
    value: getCurrentPosition ? { getCurrentPosition } : undefined,
  });

const seguro = (valor: boolean | undefined) =>
  Object.defineProperty(window, "isSecureContext", { configurable: true, value: valor });

describe("useLocalizacao", () => {
  afterEach(() => {
    vi.useRealTimers();
    seguro(true);
  });

  it("pede a posição assim que abre e usa a resposta do navegador", () => {
    const pedir = vi.fn((ok: PositionCallback) =>
      ok({ coords: { latitude: -5, longitude: -37 } } as GeolocationPosition));
    simular(pedir);
    const { result } = renderHook(useLocalizacao);
    expect(pedir).toHaveBeenCalledOnce();
    expect(result.current.estado).toEqual({ status: "usuario", coords: { lat: -5, lng: -37 } });
  });

  it.each([[1, "negada"], [2, "indisponivel"], [3, "indisponivel"]])("erro %i vira fallback %s", (code, motivo) => {
    simular((_ok: unknown, erro: PositionErrorCallback) => erro({ code } as GeolocationPositionError));
    const { result } = renderHook(useLocalizacao);
    expect(result.current.estado).toEqual({ status: "fallback", coords: LOCALIZACAO_PADRAO, motivo });
  });

  it("cai no fallback sem suporte a geolocalização", () => {
    simular(undefined);
    const { result } = renderHook(useLocalizacao);
    expect(result.current.estado).toMatchObject({ status: "fallback", motivo: "sem-suporte" });
  });

  it("explica que precisa de https em vez de parecer que o usuário negou", () => {
    seguro(false);
    const pedir = vi.fn();
    simular(pedir);
    const { result } = renderHook(useLocalizacao);
    expect(pedir).not.toHaveBeenCalled();
    expect(result.current.estado).toMatchObject({ status: "fallback", motivo: "insegura" });
  });

  it("cai no fallback se o pedido de permissão for ignorado", () => {
    vi.useFakeTimers();
    simular(() => {});
    const { result } = renderHook(useLocalizacao);
    expect(result.current.estado.status).toBe("carregando");
    act(() => {
      vi.advanceTimersByTime(12_000);
    });
    expect(result.current.estado).toMatchObject({ status: "fallback", motivo: "indisponivel" });
  });

  it("solicitar de novo pede outra vez e usa a posição se agora foi permitida", () => {
    const pedir = vi
      .fn()
      .mockImplementationOnce((_ok: unknown, erro: PositionErrorCallback) => erro({ code: 1 } as GeolocationPositionError))
      .mockImplementationOnce((ok: PositionCallback) =>
        ok({ coords: { latitude: -5, longitude: -37 } } as GeolocationPosition));
    simular(pedir);
    const { result } = renderHook(useLocalizacao);
    expect(result.current.estado).toMatchObject({ motivo: "negada" });
    act(() => result.current.solicitar());
    expect(pedir).toHaveBeenCalledTimes(2);
    expect(result.current.estado).toEqual({ status: "usuario", coords: { lat: -5, lng: -37 } });
  });
});
