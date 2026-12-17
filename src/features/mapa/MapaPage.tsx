import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Circle, CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { Coordenadas, RaioKm } from "@/domain";
import { barbeariaRepository } from "@/infra";
import { AvisoLocalizacao } from "./AvisoLocalizacao";
import { CardPerfil } from "./CardPerfil";
import { Filtros, type FiltrosMapa } from "./Filtros";
import { Legenda } from "./Legenda";
import { ESTILOS_PIN, ehPro, iconeDoPin, tipoDoPin } from "./pins";
import { useLocalizacao } from "./useLocalizacao";

const ZOOM_POR_RAIO: Record<RaioKm, number> = { 5: 12, 10: 11, 20: 10 };

function ControleDoMapa({ origem, raioKm, onCliqueFora }: {
  origem: Coordenadas;
  raioKm: RaioKm;
  onCliqueFora: () => void;
}) {
  const map = useMap();
  useMapEvents({ click: onCliqueFora });
  useEffect(() => {
    map.setView([origem.lat, origem.lng], ZOOM_POR_RAIO[raioKm]);
  }, [map, origem.lat, origem.lng, raioKm]);
  return null;
}

export default function MapaPage() {
  const { estado: localizacao, solicitar } = useLocalizacao();
  const [filtros, setFiltros] = useState<FiltrosMapa>({ raioKm: 10 });
  const [selecionado, setSelecionado] = useState<string>();
  const origem = localizacao.status === "carregando" ? undefined : localizacao.coords;

  const busca = useQuery({
    queryKey: ["mapa", "proximas", origem, filtros],
    queryFn: () => barbeariaRepository.buscarProximas({ ...filtros, origem: origem! }),
    placeholderData: keepPreviousData,
    enabled: !!origem,
  });

  // O `id` só é único dentro de cada tabela. Se um filtro remove o item, o card fecha junto.
  const itemSelecionado = busca.data?.find((e) => `${e.tipo}-${e.id}` === selecionado);

  let aviso: string | undefined;
  if (busca.isError) aviso = "Não foi possível carregar as barbearias. Tente recarregar a página.";
  else if (busca.data?.length === 0) aviso = `Nenhum resultado em um raio de ${filtros.raioKm} km com esses filtros.`;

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

      <Filtros valor={filtros} onChange={setFiltros} />

      <div role="status" className="empty:hidden">
        <AvisoLocalizacao estado={localizacao} onTentar={solicitar} />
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
            zoom={ZOOM_POR_RAIO[filtros.raioKm]}
            className="h-full w-full"
          >
            <ControleDoMapa origem={origem} raioKm={filtros.raioKm} onCliqueFora={() => setSelecionado(undefined)} />
            <Circle
              center={[origem.lat, origem.lng]}
              radius={filtros.raioKm * 1000}
              interactive={false}
              pathOptions={{ color: "#2563eb", weight: 1, fillOpacity: 0.05 }}
            />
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
                  eventHandlers={{ click: () => setSelecionado(`${e.tipo}-${e.id}`) }}
                />
              );
            })}
          </MapContainer>
        )}
        {origem && !itemSelecionado && <Legenda />}
        {itemSelecionado && (
          <CardPerfil
            item={itemSelecionado}
            referencia={localizacao.status === "usuario" ? "de você" : "do centro"}
            onFechar={() => setSelecionado(undefined)}
          />
        )}
      </main>
    </div>
  );
}
