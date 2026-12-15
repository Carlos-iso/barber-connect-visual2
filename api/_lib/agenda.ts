/** Mesma lista de `HORARIOS_ATENDIMENTO` em src/domain (há um teste que compara as duas). */
export const HORARIOS = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

const DIAS_DE_AGENDA = 60;

/** Data e hora atuais em Mossoró, como "YYYY-MM-DD" e "HH:mm" (o servidor roda em UTC). */
export function agoraEmMossoro(agora = new Date()): { data: string; hora: string } {
  const partes = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Fortaleza',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).format(agora);
  const [data, hora] = partes.split(' ');
  return { data, hora };
}

export function dataValida(data: unknown): data is string {
  if (typeof data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  const d = new Date(`${data}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(data);
}

/** Devolve a mensagem de erro, ou `null` se o horário pode ser reservado. */
export function problemaNoHorario(data: unknown, horario: unknown, agora = new Date()): string | null {
  if (!dataValida(data)) return 'Data inválida';
  if (typeof horario !== 'string' || !HORARIOS.includes(horario)) return 'Horário inválido';

  const atual = agoraEmMossoro(agora);
  if (data < atual.data || (data === atual.data && horario <= atual.hora)) return 'Esse horário já passou';

  const limite = new Date(`${atual.data}T00:00:00Z`);
  limite.setUTCDate(limite.getUTCDate() + DIAS_DE_AGENDA);
  if (data > limite.toISOString().slice(0, 10)) return `Agende com até ${DIAS_DE_AGENDA} dias de antecedência`;
  return null;
}
