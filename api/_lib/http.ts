import { neon } from '@neondatabase/serverless';

/** Cliente SQL criado sob demanda: sem DATABASE_URL a rota responde 500 em vez de quebrar no import. */
export function banco() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL não configurada');
  return neon(url);
}

export const erro = (mensagem: string, status: number) => Response.json({ erro: mensagem }, { status });

export function falhaInterna(contexto: string, e: unknown) {
  console.error(contexto, e);
  return erro('Erro interno', 500);
}

export const idValido = (valor: unknown): valor is string =>
  typeof valor === 'string' && /^[1-9]\d{0,9}$/.test(valor);
