import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import L from "leaflet";
import { EarOff, Hand, Scissors, Star, type LucideIcon } from "lucide-react";
import type { Estabelecimento } from "@/domain";

export type TipoPin = "barbeiro-surdo" | "barbearia-libras" | "barbearia" | "profissional";

interface EstiloPin {
  rotulo: string;
  Icone: LucideIcon;
  /** Cor e forma mudam juntas: o tipo não pode depender só da cor. */
  classes: string;
}

export const ESTILOS_PIN: Record<TipoPin, EstiloPin> = {
  "barbeiro-surdo": { rotulo: "Barbeiro Surdo", Icone: EarOff, classes: "rounded-full bg-violet-700" },
  "barbearia-libras": { rotulo: "Barbearia Inclusiva / Libras", Icone: Hand, classes: "rounded-[6px] bg-teal-700" },
  barbearia: { rotulo: "Outra barbearia", Icone: Scissors, classes: "rounded-[6px] bg-slate-600" },
  profissional: { rotulo: "Outro profissional", Icone: Scissors, classes: "rounded-full bg-slate-600" },
};

export function tipoDoPin(e: Estabelecimento): TipoPin {
  if (e.tipo === "profissional") return e.isDeafProfessional ? "barbeiro-surdo" : "profissional";
  return e.librasSupport ? "barbearia-libras" : "barbearia";
}

export const ehPro = (e: Estabelecimento): boolean => e.tipo === "barbearia" && e.plano === "pro";

const cache = new Map<string, L.DivIcon>();

export function iconeDoPin(tipo: TipoPin, pro: boolean): L.DivIcon {
  const chave = `${tipo}:${pro}`;
  const existente = cache.get(chave);
  if (existente) return existente;

  const { Icone, classes } = ESTILOS_PIN[tipo];
  const tamanho = pro ? 46 : 36;
  const borda = pro
    ? "border-[3px] border-amber-400 ring-4 ring-amber-400/40"
    : "border-2 border-white";
  const selo = pro
    ? `<span class="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-amber-950 shadow">${renderToStaticMarkup(createElement(Star, { size: 13, fill: "currentColor", "aria-hidden": true }))}</span>`
    : "";

  const icone = L.divIcon({
    className: "",
    html: `<div data-pin="${tipo}" data-pro="${pro}" class="relative flex h-full w-full items-center justify-center text-white shadow-md ${classes} ${borda}">${renderToStaticMarkup(createElement(Icone, { size: pro ? 24 : 20, "aria-hidden": true }))}${selo}</div>`,
    iconSize: [tamanho, tamanho],
    iconAnchor: [tamanho / 2, tamanho / 2],
    popupAnchor: [0, -tamanho / 2],
  });
  cache.set(chave, icone);
  return icone;
}
