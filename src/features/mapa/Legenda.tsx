import { Star } from "lucide-react";
import { ESTILOS_PIN, type TipoPin } from "./pins";

export function Legenda() {
  return (
    <footer aria-label="Legenda do mapa" className="border-t px-4 py-3">
      <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
        {(Object.keys(ESTILOS_PIN) as TipoPin[]).map((tipo) => {
          const { rotulo, Icone, classes } = ESTILOS_PIN[tipo];
          return (
            <li key={tipo} className="flex items-center gap-2">
              <span className={`flex h-6 w-6 items-center justify-center text-white ${classes}`}>
                <Icone size={14} aria-hidden />
              </span>
              {rotulo}
            </li>
          );
        })}
        <li className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-amber-950">
            <Star size={14} fill="currentColor" aria-hidden />
          </span>
          Assinante Pro
        </li>
      </ul>
    </footer>
  );
}
