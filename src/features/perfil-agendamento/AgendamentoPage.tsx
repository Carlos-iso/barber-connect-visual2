
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CalendarDays, CheckCircle2, Clock, Scissors } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { NovoAgendamento } from "@/domain";

const barbearia = {
  id: "barbearia-001",
  nome: "Barbearia Estilo",
  servicos: [
    { id: "1", nome: "Corte masculino", preco: 35, duracaoMin: 40 },
    { id: "2", nome: "Barba", preco: 20, duracaoMin: 30 },
    { id: "3", nome: "Cabelo + barba", preco: 50, duracaoMin: 60 },
  ],
};

const horarios = [
  "08:00", "09:00", "10:00", "11:00",
  "13:00", "14:00", "15:00", "16:00", "17:00",
];

const STORAGE_KEY = "barber-connect-agendamentos";

export function AgendamentoPage() {
  const navigate = useNavigate();

  const [clienteNome, setClienteNome] = useState("");
  const [servicoId, setServicoId] = useState("");
  const [data, setData] = useState("");
  const [horario, setHorario] = useState("");
  const [confirmado, setConfirmado] = useState(false);
  const [erro, setErro] = useState("");

  const servico = barbearia.servicos.find(
    (item) => item.id === servicoId,
  );

  const dataMinima = useMemo(() => {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
  }, []);

  const confirmarAgendamento = () => {
    setErro("");

    if (!clienteNome.trim() || !servico || !data || !horario) {
      setErro("Preencha todos os campos para continuar.");
      return;
    }

    const novo: NovoAgendamento = {
      barbeariaId: barbearia.id,
      barbeariaNome: barbearia.nome,
      clienteNome: clienteNome.trim(),
      data,
      horario,
      servicoId: servico.id,
      servico: servico.nome,
      preco: servico.preco,
    };

    try {
      const salvos = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]",
      );

      const conflito = salvos.some(
        (item: NovoAgendamento) =>
          item.barbeariaId === novo.barbeariaId &&
          item.data === novo.data &&
          item.horario === novo.horario,
      );

      if (conflito) {
        setErro("Esse horário já está reservado. Escolha outro.");
        return;
      }

      const agendamento = {
        ...novo,
        id: crypto.randomUUID(),
        criadoEm: new Date().toISOString(),
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([...salvos, agendamento]),
      );

      setConfirmado(true);
    } catch {
      setErro("Não foi possível salvar o agendamento.");
    }
  };

  if (confirmado) {
    return (
      <main className="min-h-screen bg-background px-4 py-12">
        <Card className="mx-auto max-w-lg">
          <CardContent className="space-y-5 p-8 text-center">
            <CheckCircle2 className="mx-auto h-16 w-16 text-green-600" />
            <h1 className="text-2xl font-bold">Agendamento confirmado!</h1>
            <p className="text-muted-foreground">
              Seu horário foi registrado nesta demonstração.
            </p>

            <div className="rounded-lg bg-muted p-4 text-left text-sm">
              <p><strong>Barbearia:</strong> {barbearia.nome}</p>
              <p><strong>Cliente:</strong> {clienteNome}</p>
              <p><strong>Serviço:</strong> {servico?.nome}</p>
              <p><strong>Data:</strong> {data}</p>
              <p><strong>Horário:</strong> {horario}</p>
              <p>
                <strong>Valor:</strong> R$ {servico?.preco.toFixed(2)}
              </p>
            </div>

            <Button className="w-full" onClick={() => navigate("/")}>
              Voltar ao início
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>

        <header>
          <p className="text-sm font-medium text-primary">
            BARBER CONNECT VISUAL
          </p>
          <h1 className="mt-2 text-3xl font-bold">Agendar atendimento</h1>
          <p className="mt-2 text-muted-foreground">
            Escolha o serviço, a data e o horário desejados.
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>{barbearia.nome}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="cliente">Nome do cliente</Label>
              <Input
                id="cliente"
                value={clienteNome}
                onChange={(e) => setClienteNome(e.target.value)}
                placeholder="Digite seu nome"
              />
            </div>

            <div className="space-y-3">
              <Label>Escolha o serviço</Label>
              {barbearia.servicos.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setServicoId(item.id)}
                  className={`flex w-full items-center justify-between rounded-lg border p-4 text-left transition ${
                    servicoId === item.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Scissors className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-semibold">{item.nome}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.duracaoMin} minutos
                      </p>
                    </div>
                  </div>
                  <strong>
                    R$ {item.preco.toFixed(2).replace(".", ",")}
                  </strong>
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <Label htmlFor="data">
                <CalendarDays className="mr-2 inline h-4 w-4" />
                Data do atendimento
              </Label>
              <Input
                id="data"
                type="date"
                min={dataMinima}
                value={data}
                onChange={(e) => {
                  setData(e.target.value);
                  setHorario("");
                }}
              />
            </div>

            <div className="space-y-3">
              <Label>
                <Clock className="mr-2 inline h-4 w-4" />
                Escolha o horário
              </Label>

              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {horarios.map((hora) => (
                  <Button
                    key={hora}
                    type="button"
                    variant={horario === hora ? "default" : "outline"}
                    disabled={!data}
                    onClick={() => setHorario(hora)}
                  >
                    {hora}
                  </Button>
                ))}
              </div>
              {!data && (
                <p className="text-xs text-muted-foreground">
                  Selecione uma data para escolher o horário.
                </p>
              )}
            </div>

            {servico && (
              <div className="rounded-lg bg-muted p-4">
                <p className="font-semibold">Resumo</p>
                <p className="mt-2 text-sm">{servico.nome}</p>
                <p className="text-sm text-muted-foreground">
                  Duração: {servico.duracaoMin} minutos
                </p>
                <p className="mt-2 font-bold text-primary">
                  R$ {servico.preco.toFixed(2).replace(".", ",")}
                </p>
              </div>
            )}

            {erro && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {erro}
              </p>
            )}

            <Button
              className="w-full"
              size="lg"
              onClick={confirmarAgendamento}
            >
              Confirmar agendamento
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
