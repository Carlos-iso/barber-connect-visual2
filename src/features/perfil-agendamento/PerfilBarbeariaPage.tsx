
import { useState } from "react";
import {
  Accessibility,
  BadgeCheck,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  MessageCircle,
  Pencil,
  Save,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";

import type { Barbearia } from "@/domain";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "react-router-dom";

interface RecursosAcessibilidade {
  libras: boolean;
  cadeiraRodas: boolean;
  comunicacaoEscrita: boolean;
  ambienteTranquilo: boolean;
  atendimentoNeurodivergentes: boolean;
}

interface PerfilLocal extends Barbearia {
  recursosAcessibilidade: RecursosAcessibilidade;
}

const perfilInicial: PerfilLocal = {
  tipo: "barbearia",
  id: "barbearia-001",
  nome: "Barbearia Estilo",
  endereco: "Rua das Flores, 120",
  bairro: "Centro",
  cidade: "Mossoró",
  localizacao: {
    lat: -5.187,
    lng: -37.344,
  },
  librasSupport: true,
  visualMenuActive: false,
  plano: "free",
  whatsapp: "5584999999999",
  horarioFuncionamento: "Segunda a sábado, das 08h às 18h",
  avaliacao: 4.8,
  bio: "Um espaço preparado para oferecer atendimento de qualidade, respeito e inclusão.",
  servicos: [
    { id: "1", nome: "Corte masculino", preco: 35, duracaoMin: 40 },
    { id: "2", nome: "Barba", preco: 20, duracaoMin: 30 },
    { id: "3", nome: "Cabelo + barba", preco: 50, duracaoMin: 60 },
  ],
  recursosAcessibilidade: {
    libras: true,
    cadeiraRodas: true,
    comunicacaoEscrita: true,
    ambienteTranquilo: false,
    atendimentoNeurodivergentes: true,
  },
};

const opcoesAcessibilidade: {
  chave: keyof RecursosAcessibilidade;
  titulo: string;
  descricao: string;
}[] = [
  {
    chave: "libras",
    titulo: "Atendimento em Libras",
    descricao: "Profissional preparado para comunicação em Libras.",
  },
  {
    chave: "cadeiraRodas",
    titulo: "Acesso para cadeira de rodas",
    descricao: "Estrutura acessível para pessoas com mobilidade reduzida.",
  },
  {
    chave: "comunicacaoEscrita",
    titulo: "Comunicação por escrito",
    descricao: "Possibilidade de atendimento com apoio de texto.",
  },
  {
    chave: "ambienteTranquilo",
    titulo: "Ambiente tranquilo",
    descricao: "Espaço com estímulos sonoros e visuais reduzidos.",
  },
  {
    chave: "atendimentoNeurodivergentes",
    titulo: "Atendimento inclusivo",
    descricao: "Atenção às necessidades individuais dos clientes.",
  },
];

export function PerfilBarbeariaPage() {
  const navigate = useNavigate();
  const [perfil, setPerfil] = useState(perfilInicial);
  const [editando, setEditando] = useState(false);
  const [rascunho, setRascunho] = useState(perfilInicial);

  const ehPro = perfil.plano === "pro";

  const atualizarCampo = (
    campo: keyof PerfilLocal,
    valor: string,
  ) => {
    setRascunho((atual) => ({
      ...atual,
      [campo]: valor,
    }));
  };

  const atualizarAcessibilidade = (
    chave: keyof RecursosAcessibilidade,
    valor: boolean,
  ) => {
    setRascunho((atual) => ({
      ...atual,
      recursosAcessibilidade: {
        ...atual.recursosAcessibilidade,
        [chave]: valor,
      },
      ...(chave === "libras" ? { librasSupport: valor } : {}),
    }));
  };

  const iniciarEdicao = () => {
    setRascunho(perfil);
    setEditando(true);
  };

  const salvarEdicao = () => {
    setPerfil(rascunho);
    setEditando(false);
  };

  const cancelarEdicao = () => {
    setRascunho(perfil);
    setEditando(false);
  };

  const recursosAtivos = opcoesAcessibilidade.filter(
    (opcao) => perfil.recursosAcessibilidade[opcao.chave],
  );

  const whatsappValido = perfil.whatsapp.replace(/\D/g, "");

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-primary">
              BARBER CONNECT VISUAL
            </p>
            <h1 className="mt-1 text-3xl font-bold">
              Perfil da barbearia
            </h1>
            <p className="mt-2 text-muted-foreground">
              Apresente seu estabelecimento e seus recursos de acessibilidade.
            </p>
          </div>

          {!editando ? (
            <Button onClick={iniciarEdicao}>
              <Pencil className="mr-2 h-4 w-4" />
              Editar perfil
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" onClick={cancelarEdicao}>
                <X className="mr-2 h-4 w-4" />
                Cancelar
              </Button>
              <Button onClick={salvarEdicao}>
                <Save className="mr-2 h-4 w-4" />
                Salvar
              </Button>
            </div>
          )}
        </header>

        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <Accessibility className="h-10 w-10" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-bold">
                    {perfil.nome}
                  </h2>

                  <Badge variant={ehPro ? "default" : "secondary"}>
                    {ehPro ? "Plano Pro" : "Plano Free"}
                  </Badge>
                </div>

                <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0" />
                  {perfil.endereco}, {perfil.bairro} - {perfil.cidade}
                </p>

                <div className="mt-2 flex items-center gap-2 text-sm">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <strong>{perfil.avaliacao?.toFixed(1)}</strong>
                  <span className="text-muted-foreground">
                    Avaliação demonstrativa
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {editando ? (
          <Card>
            <CardHeader>
              <CardTitle>Informações da barbearia</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome da barbearia</Label>
                <Input
                  id="nome"
                  value={rascunho.nome}
                  onChange={(e) => atualizarCampo("nome", e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="endereco">Endereço</Label>
                  <Input
                    id="endereco"
                    value={rascunho.endereco}
                    onChange={(e) => atualizarCampo("endereco", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bairro">Bairro</Label>
                  <Input
                    id="bairro"
                    value={rascunho.bairro}
                    onChange={(e) => atualizarCampo("bairro", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cidade">Cidade</Label>
                  <Input
                    id="cidade"
                    value={rascunho.cidade}
                    onChange={(e) => atualizarCampo("cidade", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="horario">Horário de funcionamento</Label>
                  <Input
                    id="horario"
                    value={rascunho.horarioFuncionamento ?? ""}
                    onChange={(e) =>
                      atualizarCampo("horarioFuncionamento", e.target.value)
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Descrição</Label>
                <Textarea
                  id="bio"
                  value={rascunho.bio ?? ""}
                  onChange={(e) => atualizarCampo("bio", e.target.value)}
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="whatsapp">WhatsApp com DDD</Label>
                <Input
                  id="whatsapp"
                  value={rascunho.whatsapp ?? ""}
                  onChange={(e) => atualizarCampo("whatsapp", e.target.value)}
                  placeholder="5584999999999"
                />
                <p className="text-xs text-muted-foreground">
                  O contato será exibido somente para estabelecimentos Pro.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Sobre a barbearia</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="leading-relaxed text-muted-foreground">
                {perfil.bio || "Nenhuma descrição cadastrada."}
              </p>

              <div className="flex items-start gap-3">
                <Clock3 className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Funcionamento</p>
                  <p className="text-sm text-muted-foreground">
                    {perfil.horarioFuncionamento || "Não informado"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Accessibility className="h-5 w-5 text-primary" />
              <CardTitle>Compromisso com a acessibilidade</CardTitle>
            </div>
            <p className="text-sm text-muted-foreground">
              Recursos informados pela própria barbearia.
            </p>
          </CardHeader>

          <CardContent className="space-y-3">
            {opcoesAcessibilidade.map((opcao) => {
              const ativo = editando
                ? rascunho.recursosAcessibilidade[opcao.chave]
                : perfil.recursosAcessibilidade[opcao.chave];

              return (
                <div
                  key={opcao.chave}
                  className="flex items-center justify-between gap-4 rounded-lg border p-4"
                >
                  <div className="min-w-0">
                    <p className="font-semibold">{opcao.titulo}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {opcao.descricao}
                    </p>
                  </div>

                  {editando ? (
                    <input
                      type="checkbox"
                      className="h-5 w-5 shrink-0 accent-primary"
                      checked={ativo}
                      aria-label={opcao.titulo}
                      onChange={(e) =>
                        atualizarAcessibilidade(opcao.chave, e.target.checked)
                      }
                    />
                  ) : ativo ? (
                    <Badge className="shrink-0 gap-1">
                      <Check className="h-3 w-3" />
                      Disponível
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="shrink-0">
                      Não informado
                    </Badge>
                  )}
                </div>
              );
            })}

            {!editando && recursosAtivos.length > 0 && (
              <div className="flex flex-wrap gap-2 border-t pt-4">
                {recursosAtivos.map((recurso) => (
                  <Badge
                    key={recurso.chave}
                    variant="secondary"
                    className="gap-1 px-3 py-1"
                  >
                    <BadgeCheck className="h-3.5 w-3.5" />
                    {recurso.titulo}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Serviços oferecidos</CardTitle>
            <p className="text-sm text-muted-foreground">
              Conheça os serviços disponíveis nesta barbearia.
            </p>
          </CardHeader>

          <CardContent className="space-y-3">
            {perfil.servicos.map((servico) => (
              <div
                key={servico.id}
                className="flex items-center justify-between gap-3 rounded-lg border p-4"
              >
                <div>
                  <p className="font-semibold">{servico.nome}</p>
                  <p className="text-sm text-muted-foreground">
                    Aproximadamente {servico.duracaoMin} minutos
                  </p>
                </div>

                <p className="font-bold text-primary">
                  R$ {servico.preco.toFixed(2).replace(".", ",")}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <MessageCircle className="mt-1 h-6 w-6 text-primary" />
              <div>
                <h3 className="font-bold">Contato pelo WhatsApp</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {ehPro
                    ? "Entre em contato diretamente com a barbearia."
                    : "O contato direto pelo WhatsApp é exclusivo do plano Pro."}
                </p>
              </div>
            </div>

            {ehPro ? (
              <Button
                disabled={!whatsappValido}
                onClick={() =>
                  window.open(
                    `https://wa.me/${whatsappValido}`,
                    "_blank",
                    "noopener,noreferrer",
                  )
                }
              >
                <MessageCircle className="mr-2 h-4 w-4" />
                Conversar
              </Button>
            ) : (
              <Button variant="outline" disabled>
                <ShieldCheck className="mr-2 h-4 w-4" />
                Recurso Pro
              </Button>
            )}
          </CardContent>
        </Card>

        <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
          <CalendarDays className="mb-2 h-5 w-5 text-primary" />
          <strong className="block text-foreground">
            <Card>
  <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
    <div className="flex items-start gap-3">
      <CalendarDays className="mt-1 h-6 w-6 text-primary" />
      <div>
        <h3 className="font-bold">Agende seu atendimento</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Escolha um serviço, uma data e um horário para sua visita.
        </p>
      </div>
    </div>

    <Button onClick={() => navigate("/agendamento")}>
      <CalendarDays className="mr-2 h-4 w-4" />
      Agendar horário
    </Button>
  </CardContent>
</Card>
          </strong>
          A funcionalidade de agendamento será desenvolvida na próxima etapa.
        </div>
      </div>
    </main>
  );
}
