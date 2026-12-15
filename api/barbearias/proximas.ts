import { banco, erro, falhaInterna } from '../_lib/http.js';

function lerNumero(valor: string | null, min: number, max: number): number | null {
  if (valor === null || valor.trim() === '') return null;
  const n = Number(valor);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return n;
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET') return erro('Método não permitido', 405);

    const url = new URL(request.url);
    const lat = lerNumero(url.searchParams.get('lat'), -90, 90);
    const lng = lerNumero(url.searchParams.get('lng'), -180, 180);
    const raioKm = lerNumero(url.searchParams.get('raio_km'), 1, 50);

    if (lat === null || lng === null || raioKm === null) {
      return erro('Parâmetros inválidos: lat (-90 a 90), lng (-180 a 180) e raio_km (1 a 50)', 400);
    }

    try {
      const sql = banco();
      return Response.json(await sql`select * from buscar_barbearias_proximas(${lat}, ${lng}, ${raioKm})`);
    } catch (e) {
      return falhaInterna('Erro na busca por proximidade:', e);
    }
  },
};
