import { banco, erro, falhaInterna, idValido } from '../_lib/http.js';

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET') return erro('Método não permitido', 405);

    const id = new URL(request.url).searchParams.get('id');
    if (!idValido(id)) return erro('Parâmetro id inválido', 400);

    try {
      const sql = banco();
      const [barbearia] = await sql`
        select
          b.id, b.nome, b.endereco, b.bairro, b.cidade,
          st_y(b.location::geometry) as latitude,
          st_x(b.location::geometry) as longitude,
          b.libras_support,
          (b.visual_menu_active and b.subscription_tier = 'pro') as visual_menu_active,
          b.subscription_tier as plano,
          case when b.subscription_tier = 'pro' then b.whatsapp end as whatsapp,
          b.horario_funcionamento, b.avaliacao, b.bio, b.recursos_acessibilidade
        from barbearias b where b.id = ${id}
      `;
      if (!barbearia) return erro('Barbearia não encontrada', 404);

      const servicos = await sql`
        select id, nome, preco, duracao_min from servicos where barbearia_id = ${id} order by id
      `;
      return Response.json({ ...barbearia, servicos });
    } catch (e) {
      return falhaInterna('Erro ao buscar o perfil:', e);
    }
  },
};
