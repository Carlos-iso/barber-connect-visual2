import {
  Accessibility, Brain, CalendarDays, Eye, MessageCircle, MessageSquareText,
  Star, VolumeX, X, type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { podeExibirWhatsapp, type EstabelecimentoProximo, type RecursosAcessibilidade } from "@/domain";
import { ESTILOS_PIN, ehPro, tipoDoPin } from "./pins";

const RECURSOS: { chave: Exclude<keyof RecursosAcessibilidade, "libras">; rotulo: string; Icone: LucideIcon }[] = [
  { chave: "cadeiraRodas", rotulo: "Cadeira de rodas", Icone: Accessibility },
  { chave: "comunicacaoEscrita", rotulo: "Comunicação por escrito", Icone: MessageSquareText },
  { chave: "ambienteTranquilo", rotulo: "Ambiente tranquilo", Icone: VolumeX },
  { chave: "atendimentoNeurodivergentes", rotulo: "Atendimento a neurodivergentes", Icone: Brain },
];

function selosDe(e: EstabelecimentoProximo) {
  const selos: { rotulo: string; Icone: LucideIcon }[] = [];
  if (e.tipo === "profissional") {
    if (e.isDeafProfessional) selos.push({ rotulo: "Barbeiro Surdo", Icone: ESTILOS_PIN["barbeiro-surdo"].Icone });
    return selos;
  }
  if (e.librasSupport) selos.push({ rotulo: "Libras", Icone: ESTILOS_PIN["barbearia-libras"].Icone });
  if (e.visualMenuActive) selos.push({ rotulo: "Menu Visual", Icone: Eye });
  for (const { chave, rotulo, Icone } of RECURSOS) {
    if (e.recursosAcessibilidade?.[chave]) selos.push({ rotulo, Icone });
  }
  return selos;
}

const botao = "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold";

interface Props {
  item: EstabelecimentoProximo;
  referencia: string;
  onFechar: () => void;
}

export function CardPerfil({ item, referencia, onFechar }: Props) {
  const selos = selosDe(item);
  const whatsapp =
    item.tipo === "barbearia" && podeExibirWhatsapp(item.plano) ? item.whatsapp?.replace(/\D/g, "") : undefined;

  return (
    <section
      aria-label={`Perfil de ${item.nome}`}
      className="absolute inset-x-3 bottom-6 z-[1100] max-h-[70%] overflow-y-auto rounded-2xl border bg-background p-4 text-foreground shadow-xl sm:left-auto sm:top-3 sm:bottom-auto sm:max-h-[calc(100%-2.5rem)] sm:w-80"
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold leading-tight">{item.nome}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{ESTILOS_PIN[tipoDoPin(item)].rotulo}</p>
        </div>
        <button
          type="button"
          onClick={onFechar}
          aria-label="Fechar"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-muted"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      {ehPro(item) && (
        <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-amber-950">
          <Star className="h-3 w-3 fill-current" aria-hidden /> Pro
        </span>
      )}

      <p className="mt-3 text-sm">
        <strong>{item.distanciaKm.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km</strong> {referencia}
      </p>
      {item.tipo === "barbearia" && (
        <p className="text-sm text-muted-foreground">{item.endereco}, {item.bairro}</p>
      )}

      {selos.length > 0 && (
        <ul aria-label="Selos de acessibilidade" className="mt-3 flex flex-wrap gap-1.5">
          {selos.map(({ rotulo, Icone }) => (
            <li key={rotulo} className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
              <Icone className="h-3.5 w-3.5" aria-hidden />
              {rotulo}
            </li>
          ))}
        </ul>
      )}

      {item.tipo === "barbearia" ? (
        <div className="mt-4 flex gap-2">
          <Link
            to={`/agendamento?barbearia=${encodeURIComponent(item.id)}`}
            className={`${botao} bg-primary text-primary-foreground hover:bg-primary/90`}
          >
            <CalendarDays className="h-4 w-4" aria-hidden /> Agendar
          </Link>
          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${botao} bg-green-700 text-white hover:bg-green-800`}
            >
              <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
            </a>
          )}
        </div>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">
          Agendamento e WhatsApp estão disponíveis apenas para barbearias.
        </p>
      )}
    </section>
  );
}
