#!/usr/bin/env node
// Aplica as migrações no banco de DATABASE_URL.
//   node --env-file=.env db/aplicar.mjs          -> só as migrações
//   node --env-file=.env db/aplicar.mjs --seed   -> migrações + dados de demonstração (APAGA as tabelas)
import { readdirSync, readFileSync } from 'node:fs';
import { Pool } from '@neondatabase/serverless';

if (!process.env.DATABASE_URL) {
  console.error('Defina DATABASE_URL (arquivo .env na raiz do projeto).');
  process.exit(1);
}

const pasta = new URL('./migrations/', import.meta.url);
const arquivos = readdirSync(pasta)
  .filter((nome) => nome.endsWith('.sql'))
  .sort()
  .map((nome) => new URL(nome, pasta));
if (process.argv.includes('--seed')) arquivos.push(new URL('./seed/demo_seed.sql', import.meta.url));

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
try {
  // A 0002 usa "create or replace" e falha se uma versão mais nova da função já existir.
  await pool.query('drop function if exists buscar_barbearias_proximas(double precision, double precision, double precision)');
  for (const arquivo of arquivos) {
    await pool.query(readFileSync(arquivo, 'utf8'));
    console.log('ok', arquivo.pathname.split('/').pop());
  }
} catch (erro) {
  console.error('Falhou:', erro.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
