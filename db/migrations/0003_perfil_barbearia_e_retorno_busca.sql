alter table barbearias add column if not exists endereco text;
alter table barbearias add column if not exists bairro text;
alter table barbearias add column if not exists cidade text;
alter table barbearias add column if not exists whatsapp text;
alter table barbearias add column if not exists horario_funcionamento text;

drop function if exists buscar_barbearias_proximas(double precision, double precision, double precision);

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
      b.visual_menu_active,
      false as is_deaf_professional,
      b.whatsapp,
      b.endereco,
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
      st_distance(pr.location, ponto.p)
    from profissionais pr
    cross join ponto
    where st_dwithin(pr.location, ponto.p, raio_km * 1000)
  )
  select
    e.tipo,
    e.id,
    e.nome,
    e.latitude,
    e.longitude,
    e.plano,
    e.libras_support,
    e.visual_menu_active,
    e.is_deaf_professional,
    e.whatsapp,
    e.endereco,
    e.horario_funcionamento,
    round((e.dist_m / 1000)::numeric, 2)::double precision as distancia_km
  from encontrados e
  order by coalesce(e.plano = 'pro', false) desc, e.dist_m
$$;