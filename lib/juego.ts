// Reglas del juego. Todo se calcula con lo que ya está guardado: no hay contadores que se puedan inflar.
// Equivocarse no quita nada, no hay comparaciones entre niños ni premios al azar.
import type { Etapa } from "./reglas.ts";

export const XP = { resuelto: 10, intentado: 5, practica: 20 } as const;

export const xpDePractica = (aciertos: number, total: number) =>
  aciertos * XP.resuelto + (total - aciertos) * XP.intentado + XP.practica;

// El nivel n empieza en 60·(n−1)² puntos: los primeros llegan rápido
export function nivelDe(xp: number) {
  const nivel = 1 + Math.floor(Math.sqrt(xp / 60));
  const desde = 60 * (nivel - 1) ** 2;
  return { nivel, enNivel: xp - desde, delNivel: 60 * nivel ** 2 - desde };
}

// Retos de un día: una meta corta, con un final claro
export const META_DIARIA: Record<Etapa, number> = { peques: 5, primaria: 8, bachillerato: 10, media: 10 };

export type Hecha = { habilidad: string; total: number; resueltos: number; aciertos: number; primeras: number; levantadas: number; dia: string | null };

export type EstadoTema = "nuevo" | "en curso" | "practicado" | "logrado" | "dominado";

// Dominado: 8 de cada 10 o más en dos días distintos
export function estadoDeTema(practicas: readonly Hecha[]): EstadoTema {
  if (!practicas.some((p) => p.resueltos > 0)) return "nuevo";
  const terminadas = practicas.filter((p) => p.resueltos >= p.total);
  if (!terminadas.length) return "en curso";
  const dias = new Set(terminadas.filter((p) => p.aciertos / p.total >= 0.8).map((p) => p.dia));
  return dias.size >= 2 ? "dominado" : dias.size === 1 ? "logrado" : "practicado";
}

export type Logro = { id: string; icono: string; nombre: string; como: string; logrado: boolean };

export function logrosDe(practicas: readonly Hecha[], racha: number, dominados: number): Logro[] {
  const terminadas = practicas.filter((p) => p.resueltos >= p.total);
  const aciertos = practicas.reduce((s, p) => s + p.aciertos, 0);
  const logro = (id: string, icono: string, nombre: string, como: string, logrado: boolean) => ({ id, icono, nombre, como, logrado });
  return [
    logro("primera", "🚀", "Primer paso", "Termina una práctica", terminadas.length >= 1),
    logro("perfecta", "💎", "Sin tropiezos", "Una práctica toda bien a la primera", terminadas.some((p) => p.primeras === p.total)),
    logro("levantada", "💪", "Volví a intentarlo", "Resuelve el repaso después de fallar", practicas.some((p) => p.levantadas > 0)),
    logro("cinco", "🎒", "Explorador", "Termina 5 prácticas", terminadas.length >= 5),
    logro("cincuenta", "⭐", "50 estrellas", "Consigue 50 estrellas", aciertos >= 50),
    logro("tema", "🏆", "Tema dominado", "Muy bien en un tema, dos días distintos", dominados >= 1),
    logro("racha3", "🔥", "Tres días", "Practica 3 días seguidos", racha >= 3),
    logro("racha7", "🌟", "Una semana", "Practica 7 días seguidos", racha >= 7),
  ];
}
