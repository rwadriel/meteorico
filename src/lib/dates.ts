const TZ = "America/Sao_Paulo";

/** Data de hoje no formato YYYY-MM-DD no fuso de São Paulo. */
export function todayStr(): string {
  return dateToStr(new Date());
}

export function dateToStr(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/** Hora atual "HH:MM" no fuso de São Paulo. */
export function nowTimeStr(): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

/** Dia da semana (0=domingo..6=sábado) de uma data YYYY-MM-DD. */
export function weekDayOf(dateStr: string): number {
  const d = new Date(dateStr + "T12:00:00");
  return d.getUTCDay();
}

export function formatDateBR(dateStr: string): string {
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
}

export function formatDateTimeBR(d: Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

/** true se o item pendente já passou do prazo (só faz sentido para o dia de hoje). */
export function isPastDeadline(deadlineTime: string | null | undefined): boolean {
  if (!deadlineTime) return false;
  return nowTimeStr() > deadlineTime;
}
