import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

function lerNumero(valor: string | null, min: number, max: number): number | null {
  if (valor === null || valor.trim() === '') return null;
  const n = Number(valor);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return n;
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'GET') {
    return Response.json({ erro: 'Método não permitido' }, { status: 405 });
  }

  const url = new URL(request.url);
  const lat = lerNumero(url.searchParams.get('lat'), -90, 90);
  const lng = lerNumero(url.searchParams.get('lng'), -180, 180);
  const raioKm = lerNumero(url.searchParams.get('raio_km'), 1, 50);

  if (lat === null || lng === null || raioKm === null) {
    return Response.json(
      { erro: 'Parâmetros inválidos: lat (-90 a 90), lng (-180 a 180) e raio_km (1 a 50)' },
      { status: 400 },
    );
  }

  try {
    const resultados = await sql`
      select * from buscar_barbearias_proximas(${lat}, ${lng}, ${raioKm})
    `;
    return Response.json(resultados);
  } catch (err) {
    console.error('Erro na busca por proximidade:', err);
    return Response.json({ erro: 'Erro interno' }, { status: 500 });
  }
}