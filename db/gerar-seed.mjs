#!/usr/bin/env node
// Gera db/seed/demo_seed.sql a partir de src/infra/demo/dados.json (mesmos dados do modo demo).
import { readFileSync, writeFileSync } from 'node:fs';

const dados = JSON.parse(readFileSync(new URL('../src/infra/demo/dados.json', import.meta.url), 'utf8'));
const t = (v) => `'${String(v).replaceAll("'", "''")}'`;
const ponto = ({ lat, lng }) => `st_setsrid(st_makepoint(${lng}, ${lat}), 4326)::geography`;

const barbearias = dados.barbearias.map((b) =>
  `  (${[t(b.nome), ponto(b), b.libras, b.menuVisual, t(b.plano), t(b.whatsapp), t(b.endereco), t(b.bairro), t('Mossoró'), t(b.horario), b.avaliacao, t(b.bio), `${t(JSON.stringify(b.recursos))}::jsonb`].join(', ')})`,
);
const profissionais = dados.profissionais.map((p) => `  (${t(p.nome)}, ${ponto(p)}, ${p.surdo})`);
const servicos = dados.servicos.map((s) => `  (${t(s.nome)}, ${s.preco}, ${s.duracaoMin})`);

writeFileSync(new URL('./seed/demo_seed.sql', import.meta.url), `-- Gerado por db/gerar-seed.mjs. Dados fictícios para a demonstração.
-- ATENÇÃO: apaga barbearias, profissionais, serviços e agendamentos.
truncate agendamentos, servicos, barbearias, profissionais restart identity cascade;

insert into barbearias (nome, location, libras_support, visual_menu_active, subscription_tier, whatsapp, endereco, bairro, cidade, horario_funcionamento, avaliacao, bio, recursos_acessibilidade) values
${barbearias.join(',\n')};

insert into profissionais (nome, location, is_deaf_professional) values
${profissionais.join(',\n')};

insert into servicos (barbearia_id, nome, preco, duracao_min)
select b.id, s.nome, s.preco, s.duracao_min
from barbearias b
cross join (values
${servicos.join(',\n')}
) as s(nome, preco, duracao_min)
order by b.id;
`);
console.log('db/seed/demo_seed.sql gerado');
