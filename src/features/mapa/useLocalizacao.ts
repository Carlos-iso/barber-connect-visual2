import { useCallback, useEffect, useRef, useState } from "react";
import type { Coordenadas } from "@/domain";

/** Centro de Mossoró/RN: usado quando não dá para obter a localização do usuário. */
export const LOCALIZACAO_PADRAO: Coordenadas = { lat: -5.1878, lng: -37.3442 };

export type MotivoFallback = "negada" | "indisponivel" | "sem-suporte" | "insegura";

export type EstadoLocalizacao =
  | { status: "carregando" }
  | { status: "usuario"; coords: Coordenadas }
  | { status: "fallback"; coords: Coordenadas; motivo: MotivoFallback };

const fallback = (motivo: MotivoFallback): EstadoLocalizacao => ({
  status: "fallback",
  coords: LOCALIZACAO_PADRAO,
  motivo,
});

export function useLocalizacao() {
  const [estado, setEstado] = useState<EstadoLocalizacao>({ status: "carregando" });
  const cancelar = useRef<() => void>();

  /** Pede a posição ao navegador, o que faz ele exibir o aviso de permissão. */
  const solicitar = useCallback(() => {
    cancelar.current?.();

    // Fora de HTTPS (ou localhost) o navegador nega sem mostrar nenhum aviso.
    if (window.isSecureContext === false) {
      setEstado(fallback("insegura"));
      return;
    }
    if (!navigator.geolocation) {
      setEstado(fallback("sem-suporte"));
      return;
    }

    setEstado({ status: "carregando" });
    let ativo = true;
    const concluir = (novo: EstadoLocalizacao) => {
      if (ativo) setEstado(novo);
    };
    // O `timeout` da API só conta depois da resposta ao pedido de permissão:
    // se o usuário ignorar o aviso do navegador, este timer libera o mapa.
    const limite = window.setTimeout(() => concluir(fallback("indisponivel")), 12_000);
    cancelar.current = () => {
      ativo = false;
      window.clearTimeout(limite);
    };

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        window.clearTimeout(limite);
        concluir({ status: "usuario", coords: { lat: coords.latitude, lng: coords.longitude } });
      },
      (erro) => {
        window.clearTimeout(limite);
        concluir(fallback(erro.code === 1 ? "negada" : "indisponivel"));
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  }, []);

  useEffect(() => {
    solicitar();
    return () => cancelar.current?.();
  }, [solicitar]);

  return { estado, solicitar };
}
