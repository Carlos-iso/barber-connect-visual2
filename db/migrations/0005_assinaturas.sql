-- 0005_assinaturas.sql
-- Assinatura atual de cada barbearia: plano (free ou pro) e período.

create table if not exists assinaturas (
  id            bigint generated always as identity primary key,
  barbearia_id  bigint not null unique references barbearias(id) on delete cascade,
  tier          text not null default 'free' check (tier in ('free', 'pro')),
  inicio_em     timestamptz,
  expira_em     timestamptz,
  created_at    timestamptz not null default now()
);