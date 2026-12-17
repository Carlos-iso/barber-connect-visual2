import { LocateFixed } from "lucide-react";
import type { EstadoLocalizacao, MotivoFallback } from "./useLocalizacao";

const AVISOS: Record<MotivoFallback, string> = {
  negada:
    "Localização bloqueada. Toque no cadeado ao lado do endereço do site, permita a localização e tente de novo. Enquanto isso, mostrando o centro de Mossoró.",
  indisponivel: "Não foi possível obter sua localização. Mostrando o centro de Mossoró.",
  "sem-suporte": "Seu navegador não oferece localização. Mostrando o centro de Mossoró.",
  insegura:
    "O navegador só libera a localização em páginas seguras (https). Mostrando o centro de Mossoró.",
};

interface Props {
  estado: EstadoLocalizacao;
  onTentar: () => void;
}

export function AvisoLocalizacao({ estado, onTentar }: Props) {
  if (estado.status !== "fallback") return null;
  // Tentar de novo não adianta sem suporte ou fora de https.
  const podeTentar = estado.motivo === "negada" || estado.motivo === "indisponivel";

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-amber-100 px-4 py-2 text-sm text-amber-950">
      <p className="min-w-0 flex-1">{AVISOS[estado.motivo]}</p>
      {podeTentar && (
        <button
          type="button"
          onClick={onTentar}
          className="flex min-h-11 items-center gap-2 rounded-xl bg-amber-950 px-3 font-semibold text-amber-50"
        >
          <LocateFixed className="h-4 w-4" aria-hidden />
          Usar minha localização
        </button>
      )}
    </div>
  );
}
