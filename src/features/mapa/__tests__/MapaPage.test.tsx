import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import MapaPage from "../MapaPage";

// Como no react-leaflet real, `center` só vale na montagem do mapa.
vi.mock("react-leaflet", () => ({
  MapContainer: ({ center, children }: { center: [number, number]; children: ReactNode }) => {
    const [inicial] = useState(center);
    return <div data-testid="mapa" data-centro={inicial.join(",")}>{children}</div>;
  },
  TileLayer: () => null,
  Circle: () => null,
  CircleMarker: () => null,
  Marker: () => null,
  Popup: () => null,
  useMap: () => ({ setView: () => {} }),
  useMapEvents: () => null,
}));
vi.mock("../Legenda", () => ({ Legenda: () => null }));
vi.mock("@/infra", () => ({ barbeariaRepository: { buscarProximas: async () => [] } }));

describe("MapaPage", () => {
  afterEach(() => vi.useRealTimers());

  it("recentra o mapa se a localização for permitida depois do prazo", () => {
    vi.useFakeTimers();
    let permitir: PositionCallback = () => {};
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: { getCurrentPosition: (ok: PositionCallback) => (permitir = ok) },
    });

    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <MapaPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    act(() => {
      vi.advanceTimersByTime(12_000);
    });
    expect(screen.getByTestId("mapa").dataset.centro).toBe("-5.1878,-37.3442");

    act(() => {
      permitir({ coords: { latitude: -5.8, longitude: -35.2 } } as GeolocationPosition);
    });
    expect(screen.getByTestId("mapa").dataset.centro).toBe("-5.8,-35.2");
  });
});
