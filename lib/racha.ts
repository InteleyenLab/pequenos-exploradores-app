// Cálculo puro de racha de días seguidos en hora de Colombia (America/Bogota).

const FORMATEADOR_CO = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Bogota",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function diaEnColombia(fecha: Date = new Date()): string {
  return FORMATEADOR_CO.format(fecha);
}

export function ayerDe(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d) - 86_400_000);
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export function calcularRacha(dias: readonly string[], hoyYmd: string = diaEnColombia()): number {
  const unicos = new Set(dias);
  const ayer = ayerDe(hoyYmd);
  let cursor = unicos.has(hoyYmd) ? hoyYmd : unicos.has(ayer) ? ayer : null;
  let total = 0;
  while (cursor && unicos.has(cursor)) {
    total += 1;
    cursor = ayerDe(cursor);
  }
  return total;
}
