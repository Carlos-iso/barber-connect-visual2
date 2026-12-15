-- 0004: perfil, serviços e agendamentos (MVP). Pode rodar mais de uma vez.
alter table barbearias add column if not exists bio text;
alter table barbearias add column if not exists avaliacao numeric(2,1);
alter table barbearias add column if not exists recursos_acessibilidade jsonb not null default '{}'::jsonb;

create table if not exists servicos (
  id            bigint generated always as identity primary key,
  barbearia_id  bigint not null references barbearias(id) on delete cascade,
  nome          text not null,
  preco         numeric(8,2) not null check (preco >= 0),
  duracao_min   integer not null check (duracao_min > 0)
);

create table if not exists agendamentos (
  id            uuid primary key default gen_random_uuid(),
  barbearia_id  bigint not null references barbearias(id) on delete cascade,
  servico_id    bigint not null references servicos(id) on delete cascade,
  servico       text not null,
  preco         numeric(8,2) not null,
  cliente_nome  text not null check (char_length(cliente_nome) between 2 and 60),
  data          date not null,
  horario       text not null,
  criado_em     timestamptz not null default now(),
  unique (barbearia_id, data, horario)
);

drop function if exists buscar_barbearias_proximas(double precision, double precision, double precision);

-- WhatsApp e Menu Visual são recursos do plano Pro: a regra é aplicada aqui,
-- para o contato de barbearias Free nunca sair do banco.
create function buscar_barbearias_proximas(
  lat double precision,
  lng double precision,
  raio_km double precision
)
returns table (
  tipo                  text,
  id                    bigint,
  nome                  text,
  latitude              double precision,
  longitude             double precision,
  plano                 text,
  libras_support        boolean,
  visual_menu_active    boolean,
  is_deaf_professional  boolean,
  whatsapp              text,
  endereco              text,
  bairro                text,
  cidade                text,
  horario_funcionamento text,
  distancia_km          double precision
)
language sql
stable
as $$
  with ponto as (
    select st_setsrid(st_makepoint(lng, lat), 4326)::geography as p
  ),
  encontrados as (
    select
      'barbearia'::text as tipo,
      b.id,
      b.nome,
      st_y(b.location::geometry) as latitude,
      st_x(b.location::geometry) as longitude,
      b.subscription_tier as plano,
      b.libras_support,
      (b.visual_menu_active and b.subscription_tier = 'pro') as visual_menu_active,
      false as is_deaf_professional,
      case when b.subscription_tier = 'pro' then b.whatsapp end as whatsapp,
      b.endereco,
      b.bairro,
      b.cidade,
      b.horario_funcionamento,
      st_distance(b.location, ponto.p) as dist_m
    from barbearias b
    cross join ponto
    where st_dwithin(b.location, ponto.p, raio_km * 1000)

    union all

    select
      'profissional'::text,
      pr.id,
      pr.nome,
      st_y(pr.location::geometry),
      st_x(pr.location::geometry),
      null::text,
      false,
      false,
      pr.is_deaf_professional,
      null::text,
      null::text,
      null::text,
      null::text,
      null::text,
      st_distance(pr.location, ponto.p)
    from profissionais pr
    cross join ponto
    where st_dwithin(pr.location, ponto.p, raio_km * 1000)
  )
  select
    e.tipo, e.id, e.nome, e.latitude, e.longitude, e.plano, e.libras_support,
    e.visual_menu_active, e.is_deaf_professional, e.whatsapp, e.endereco,
    e.bairro, e.cidade, e.horario_funcionamento,
    round((e.dist_m / 1000)::numeric, 2)::double precision as distancia_km
  from encontrados e
  order by coalesce(e.plano = 'pro', false) desc, e.dist_m
$$;
