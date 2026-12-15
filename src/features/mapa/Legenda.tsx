import { useState } from "react";
import { Info, Star } from "lucide-react";
import { ESTILOS_PIN, type TipoPin } from "./pins";

export function Legenda() {
  // Aberta por padrão onde há espaço; no celular começa recolhida para não cobrir o mapa.
  const [aberta] = useState(() => window.matchMedia("(min-width: 640px)").matches);

  return (
    <details
      open={aberta}
      className="absolute bottom-6 left-3 z-[1000] max-w-[calc(100%-1.5rem)] rounded-xl border bg-background/95 text-xs text-foreground shadow-lg"
    >
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 px-3 text-sm font-semibold">
        <Info className="h-4 w-4" aria-hidden />
        Legenda
      </summary>
      <ul className="space-y-2 px-3 pb-3">
        {(Object.keys(ESTILOS_PIN) as TipoPin[]).map((tipo) => {
          const { rotulo, Icone, classes } = ESTILOS_PIN[tipo];
          return (
            <li key={tipo} className="flex items-center gap-2">
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center text-white ${classes}`}>
                <Icone size={14} aria-hidden />
              </span>
              {rotulo}
            </li>
          );
        })}
        <li className="flex items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400 text-amber-950">
            <Star size={14} fill="currentColor" aria-hidden />
          </span>
          Assinante Pro
        </li>
      </ul>
    </details>
  );
}
