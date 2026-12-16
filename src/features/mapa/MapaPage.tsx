import "leaflet/dist/leaflet.css";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { CircleMarker, MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import { barbeariaRepository } from "@/infra";
import { Legenda } from "./Legenda";
import { ESTILOS_PIN, ehPro, iconeDoPin, tipoDoPin } from "./pins";
import { useLocalizacao, type MotivoFallback } from "./useLocalizacao";

const RAIO_KM = 20;

const AVISOS: Record<MotivoFallback, string> = {
  negada: "Localização não permitida. Mostrando o centro de Mossoró.",
  indisponivel: "Não foi possível obter sua localização. Mostrando o centro de Mossoró.",
  "sem-suporte": "Seu navegador não oferece localização. Mostrando o centro de Mossoró.",
};

export default function MapaPage() {
  const localizacao = useLocalizacao();
  const origem = localizacao.status === "carregando" ? undefined : localizacao.coords;

  const busca = useQuery({
    queryKey: ["mapa", "proximas", origem, RAIO_KM],
    queryFn: () => barbeariaRepository.buscarProximas({ origem: origem!, raioKm: RAIO_KM }),
    enabled: !!origem,
  });

  let aviso: string | undefined;
  if (busca.isError) aviso = "Não foi possível carregar as barbearias. Tente recarregar a página.";
  else if (busca.data?.length === 0) aviso = `Nenhuma barbearia encontrada em um raio de ${RAIO_KM} km.`;

  return (
    <div className="flex h-[100dvh] flex-col bg-background">
      <header className="flex items-center gap-3 border-b px-4 py-3">
        <Link
          to="/"
          aria-label="Voltar ao início"
          className="flex h-11 w-11 items-center justify-center rounded-xl border hover:bg-muted"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </Link>
        <h1 className="text-xl font-bold">Barbearias perto de você</h1>
      </header>

      <div role="status" className="empty:hidden">
        {localizacao.status === "fallback" && (
          <p className="bg-amber-100 px-4 py-2 text-sm text-amber-950">{AVISOS[localizacao.motivo]}</p>
        )}
        {aviso && <p className="bg-slate-100 px-4 py-2 text-sm text-slate-900">{aviso}</p>}
      </div>

      {/* `isolate` mantém os z-index altos do Leaflet abaixo de toasts e modais do app. */}
      <main className="relative isolate flex-1">
        {!origem ? (
          <p className="flex h-full items-center justify-center text-muted-foreground">
            Obtendo sua localização...
          </p>
        ) : (
          // `center` só vale na montagem. A `key` recria o mapa quando a origem muda, por exemplo
          // se a permissão for aceita depois do prazo e o mapa já estiver no centro de Mossoró.
          <MapContainer
            key={`${origem.lat},${origem.lng}`}
            center={[origem.lat, origem.lng]}
            zoom={13}
            className="h-full w-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {localizacao.status === "usuario" && (
              <CircleMarker
                center={[origem.lat, origem.lng]}
                radius={9}
                pathOptions={{ color: "#fff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 }}
              >
                <Popup>Você está aqui</Popup>
              </CircleMarker>
            )}
            {busca.data?.map((e) => {
              const tipo = tipoDoPin(e);
              const pro = ehPro(e);
              return (
                <Marker
                  key={`${e.tipo}-${e.id}`}
                  position={[e.localizacao.lat, e.localizacao.lng]}
                  icon={iconeDoPin(tipo, pro)}
                  title={`${e.nome} (${ESTILOS_PIN[tipo].rotulo}${pro ? ", Pro" : ""})`}
                  zIndexOffset={pro ? 1000 : 0}
                >
                  <Popup>
                    <strong className="block text-sm">{e.nome}</strong>
                    <span className="block">{ESTILOS_PIN[tipo].rotulo}</span>
                    {e.tipo === "barbearia" && (
                      <span className="block">{e.endereco}, {e.bairro}</span>
                    )}
                    <span className="block">
                      {e.distanciaKm.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km
                      {localizacao.status === "usuario" ? " de você" : " do centro"}
                    </span>
                    {pro && (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-amber-950">
                        <Star className="h-3 w-3 fill-current" aria-hidden /> Pro
                      </span>
                    )}
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        )}
        {origem && <Legenda />}
      </main>
    </div>
  );
}
