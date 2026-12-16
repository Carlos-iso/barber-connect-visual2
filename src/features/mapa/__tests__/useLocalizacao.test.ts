import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LOCALIZACAO_PADRAO, useLocalizacao } from "../useLocalizacao";

const simular = (getCurrentPosition: unknown) =>
  Object.defineProperty(navigator, "geolocation", {
    configurable: true,
    value: getCurrentPosition ? { getCurrentPosition } : undefined,
  });

describe("useLocalizacao", () => {
  afterEach(() => vi.useRealTimers());

  it("usa a posição do navegador quando permitida", () => {
    simular((ok: PositionCallback) =>
      ok({ coords: { latitude: -5, longitude: -37 } } as GeolocationPosition));
    const { result } = renderHook(useLocalizacao);
    expect(result.current).toEqual({ status: "usuario", coords: { lat: -5, lng: -37 } });
  });

  it.each([[1, "negada"], [2, "indisponivel"], [3, "indisponivel"]])("erro %i vira fallback %s", (code, motivo) => {
    simular((_ok: unknown, erro: PositionErrorCallback) => erro({ code } as GeolocationPositionError));
    const { result } = renderHook(useLocalizacao);
    expect(result.current).toEqual({ status: "fallback", coords: LOCALIZACAO_PADRAO, motivo });
  });

  it("cai no fallback sem suporte a geolocalização", () => {
    simular(undefined);
    const { result } = renderHook(useLocalizacao);
    expect(result.current).toMatchObject({ status: "fallback", motivo: "sem-suporte" });
  });

  it("cai no fallback se o pedido de permissão for ignorado", () => {
    vi.useFakeTimers();
    simular(() => {});
    const { result } = renderHook(useLocalizacao);
    expect(result.current.status).toBe("carregando");
    act(() => {
      vi.advanceTimersByTime(12_000);
    });
    expect(result.current).toMatchObject({ status: "fallback", motivo: "indisponivel" });
  });
});
