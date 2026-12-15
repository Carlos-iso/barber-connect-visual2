import { dataValida, problemaNoHorario } from './_lib/agenda.js';
import { banco, erro, falhaInterna, idValido } from './_lib/http.js';

async function listarOcupados(url: URL): Promise<Response> {
  const barbeariaId = url.searchParams.get('barbeariaId');
  const data = url.searchParams.get('data');
  if (!idValido(barbeariaId) || !dataValida(data)) return erro('Informe barbeariaId e data (YYYY-MM-DD)', 400);

  try {
    const sql = banco();
    // Só os horários: a rota é pública e não pode expor nomes de clientes.
    const linhas = await sql`
      select horario from agendamentos where barbearia_id = ${barbeariaId} and data = ${data} order by horario
    `;
    return Response.json({ horarios: linhas.map((l) => l.horario) });
  } catch (e) {
    return falhaInterna('Erro ao listar horários:', e);
  }
}

async function reservar(request: Request): Promise<Response> {
  const corpo = await request.json().catch(() => null);
  if (!corpo || typeof corpo !== 'object') return erro('Corpo inválido', 400);

  const { barbeariaId, servicoId, data, horario } = corpo;
  const clienteNome = typeof corpo.clienteNome === 'string' ? corpo.clienteNome.trim() : '';

  if (!idValido(barbeariaId) || !idValido(servicoId)) return erro('Barbearia ou serviço inválido', 400);
  if (clienteNome.length < 2 || clienteNome.length > 60) return erro('Informe um nome de 2 a 60 letras', 400);
  const problema = problemaNoHorario(data, horario);
  if (problema) return erro(problema, 400);

  try {
    const sql = banco();
    // Nome do serviço e preço saem do banco, nunca do que o navegador enviou.
    const [novo] = await sql`
      with gravado as (
        insert into agendamentos (barbearia_id, servico_id, servico, preco, cliente_nome, data, horario)
        select s.barbearia_id, s.id, s.nome, s.preco, ${clienteNome}, ${data}, ${horario}
        from servicos s where s.id = ${servicoId} and s.barbearia_id = ${barbeariaId}
        returning *
      )
      select g.id, g.barbearia_id, b.nome as barbearia_nome, g.cliente_nome,
             to_char(g.data, 'YYYY-MM-DD') as data, g.horario, g.servico_id, g.servico, g.preco, g.criado_em
      from gravado g join barbearias b on b.id = g.barbearia_id
    `;
    if (!novo) return erro('Serviço não encontrado nessa barbearia', 404);

    return Response.json(
      {
        id: novo.id,
        barbeariaId: String(novo.barbearia_id),
        barbeariaNome: novo.barbearia_nome,
        clienteNome: novo.cliente_nome,
        data: novo.data,
        horario: novo.horario,
        servicoId: String(novo.servico_id),
        servico: novo.servico,
        preco: Number(novo.preco),
        criadoEm: new Date(novo.criado_em).toISOString(),
      },
      { status: 201 },
    );
  } catch (e) {
    if ((e as { code?: string }).code === '23505') return erro('Esse horário já está reservado', 409);
    return falhaInterna('Erro ao reservar:', e);
  }
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'GET') return listarOcupados(new URL(request.url));
    if (request.method === 'POST') return reservar(request);
    return erro('Método não permitido', 405);
  },
};
