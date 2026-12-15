-- Gerado por db/gerar-seed.mjs. Dados fictícios para a demonstração.
-- ATENÇÃO: apaga barbearias, profissionais, serviços e agendamentos.
truncate agendamentos, servicos, barbearias, profissionais restart identity cascade;

insert into barbearias (nome, location, libras_support, visual_menu_active, subscription_tier, whatsapp, endereco, bairro, cidade, horario_funcionamento, avaliacao, bio, recursos_acessibilidade) values
  ('Barbearia Mãos que Falam', st_setsrid(st_makepoint(-37.3425, -5.1902), 4326)::geography, true, true, 'pro', '5500000000000', 'Rua das Acácias, 120', 'Centro', 'Mossoró', 'Seg a Sáb, 08h às 18h', 4.9, 'Equipe fluente em Libras e Bancada Visual em todas as cadeiras.', '{"libras":true,"cadeiraRodas":true,"comunicacaoEscrita":true,"ambienteTranquilo":true,"atendimentoNeurodivergentes":true}'::jsonb),
  ('Studio Visual Betânia', st_setsrid(st_makepoint(-37.3531, -5.1712), 4326)::geography, false, true, 'pro', '5500000000000', 'Av. do Sol, 890', 'Nova Betânia', 'Mossoró', 'Ter a Sáb, 09h às 20h', 4.8, 'Escolha o corte pela tela, sem precisar explicar em voz alta.', '{"comunicacaoEscrita":true,"ambienteTranquilo":true}'::jsonb),
  ('Barbearia do Mercado', st_setsrid(st_makepoint(-37.3502, -5.1841), 4326)::geography, true, false, 'free', '5500000000000', 'Praça do Mercado, 45', 'Centro', 'Mossoró', 'Seg a Sáb, 08h às 18h', 4.6, 'Barbearia tradicional com atendimento em Libras.', '{"libras":true,"cadeiraRodas":true}'::jsonb),
  ('Barbearia Abolição', st_setsrid(st_makepoint(-37.3659, -5.166), 4326)::geography, false, false, 'free', '5500000000000', 'Rua das Palmeiras, 215', 'Abolição', 'Mossoró', 'Seg a Sáb, 08h30 às 18h30', 4.5, 'Corte e barba com hora marcada.', '{}'::jsonb),
  ('Navalha Alto de São Manoel', st_setsrid(st_makepoint(-37.3208, -5.2043), 4326)::geography, true, false, 'free', '5500000000000', 'Av. Leste, 1500', 'Alto de São Manoel', 'Mossoró', 'Seg a Sex, 09h às 19h', 4.4, 'Atendimento em Libras às terças e quintas.', '{"libras":true}'::jsonb);

insert into profissionais (nome, location, is_deaf_professional) values
  ('Rafael Lima', st_setsrid(st_makepoint(-37.3472, -5.188), 4326)::geography, true),
  ('Diego Souza', st_setsrid(st_makepoint(-37.336, -5.1975), 4326)::geography, true),
  ('Marcos Alves', st_setsrid(st_makepoint(-37.3398, -5.1788), 4326)::geography, false);

insert into servicos (barbearia_id, nome, preco, duracao_min)
select b.id, s.nome, s.preco, s.duracao_min
from barbearias b
cross join (values
  ('Corte masculino', 35, 40),
  ('Barba', 20, 30),
  ('Cabelo + barba', 50, 60)
) as s(nome, preco, duracao_min)
order by b.id;
