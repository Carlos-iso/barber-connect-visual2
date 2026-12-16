import { Eye, type LucideIcon } from "lucide-react";
import type { FiltrosBusca, RaioKm } from "@/domain";
import { ESTILOS_PIN } from "./pins";

export type FiltrosMapa = Omit<FiltrosBusca, "origem">;
type ChaveTipo = "apenasBarbeiroSurdo" | "apenasLibras" | "apenasBancadaVisual";

const TIPOS: { chave: ChaveTipo; rotulo: string; Icone: LucideIcon }[] = [
  { chave: "apenasBarbeiroSurdo", rotulo: "Barbeiro Surdo", Icone: ESTILOS_PIN["barbeiro-surdo"].Icone },
  { chave: "apenasLibras", rotulo: "Libras", Icone: ESTILOS_PIN["barbearia-libras"].Icone },
  { chave: "apenasBancadaVisual", rotulo: "Menu Visual", Icone: Eye },
];

const RAIOS: RaioKm[] = [5, 10, 20];

const classesBotao = (ativo: boolean) =>
  `flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-3 text-sm font-medium transition-colors ${
    ativo ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-muted"
  }`;

interface Props {
  valor: FiltrosMapa;
  onChange: (valor: FiltrosMapa) => void;
}

export function Filtros({ valor, onChange }: Props) {
  return (
    <div className="space-y-2 border-b px-4 py-2">
      <div role="group" aria-label="Tipo de atendimento" className="flex flex-wrap gap-2">
        {TIPOS.map(({ chave, rotulo, Icone }) => (
          <button
            key={chave}
            type="button"
            aria-pressed={!!valor[chave]}
            onClick={() => onChange({ ...valor, [chave]: !valor[chave] })}
            className={classesBotao(!!valor[chave])}
          >
            <Icone className="h-4 w-4" aria-hidden />
            {rotulo}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Raio de distância" className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground" aria-hidden>Raio</span>
        {RAIOS.map((raio) => (
          <button
            key={raio}
            type="button"
            aria-pressed={valor.raioKm === raio}
            onClick={() => onChange({ ...valor, raioKm: raio })}
            className={classesBotao(valor.raioKm === raio)}
          >
            {raio} km
          </button>
        ))}
      </div>
    </div>
  );
}
