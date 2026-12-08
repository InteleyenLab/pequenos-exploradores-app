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

// Cuenta los días practicados. Se puede descansar un día por semana sin perder la racha.
export function calcularRacha(dias: readonly string[], hoyYmd: string = diaEnColombia()): number {
  const unicos = new Set(dias);
  // Hoy todavía no cuenta como falta
  let cursor = unicos.has(hoyYmd) ? hoyYmd : ayerDe(hoyYmd);
  let total = 0;
  let ultimoDescanso = -7;
  for (let i = 0; ; i++) {
    if (unicos.has(cursor)) total += 1;
    else if (i - ultimoDescanso >= 7 && unicos.has(ayerDe(cursor))) ultimoDescanso = i;
    else return total;
    cursor = ayerDe(cursor);
  }
}
