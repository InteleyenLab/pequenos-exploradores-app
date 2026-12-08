// Cómo se responde cada reto: tocando una opción, armando el número o moviéndose en la recta.
// Se calcula en el servidor. Las opciones incluyen la correcta mezclada, sin señalarla.
import { azar, entre } from "./fracciones.ts";
import { F, GRADO_DE, igual, mostrar, type Fraccion, type Item } from "./motor.ts";

export type Formato =
  | { tipo: "opciones"; opciones: string[] }
  | { tipo: "teclado" }
  | { tipo: "recta"; min: number; max: number };

function opcionesDe(item: Item): string[] {
  const r = azar(item.semilla ^ 0x5bd1e995);
  const { n, d } = item.respuesta;
  const elegidas: Fraccion[] = [item.respuesta];
  const agregar = (f: Fraccion | null) => {
    // En primaria y en probabilidad no tienen sentido los negativos que no vienen de un error real
    if (!f || (f.n < 0 && n >= 0) || elegidas.some((x) => igual(x, f))) return;
    elegidas.push(f);
  };
  for (const [v] of item.errores) if (elegidas.length < 4) agregar(v);
  for (let i = 0; i < 40 && elegidas.length < 4; i++) {
    const salto = entre(r, 1, i < 20 ? 3 : 12) * (r() < 0.5 ? -1 : 1);
    agregar(d === 1 ? F(n + salto) : F(n + salto, d));
  }
  for (let k = 1; elegidas.length < 4; k++) agregar(F(n + k * d, d));
  // Mezclar
  for (let i = elegidas.length - 1; i > 0; i--) {
    const j = entre(r, 0, i);
    [elegidas[i], elegidas[j]] = [elegidas[j], elegidas[i]];
  }
  return elegidas.map((f) => mostrar(item.skill, f));
}

function rectaDe(item: Item): Formato | null {
  const { n, d } = item.respuesta;
  if (d !== 1) return null;
  if ((item.skill === "SUM1" || item.skill === "RES1") && n >= 0 && n <= 20) return { tipo: "recta", min: 0, max: 20 };
  if ((item.skill === "S2a" || item.skill === "S2b") && Math.abs(n) <= 20) return { tipo: "recta", min: -20, max: 20 };
  return null;
}

// El orden alterna las formas para que no sea siempre lo mismo. El repaso sin ayuda se escribe.
export function formatoDe(item: Item, orden: number, esRefuerzo = false): Formato {
  const opciones = (): Formato => ({ tipo: "opciones", opciones: opcionesDe(item) });
  const peque = GRADO_DE[item.skill] <= 2;
  if (orden % 5 === 2) return rectaDe(item) ?? (peque ? opciones() : { tipo: "teclado" });
  if (peque) return opciones();
  if (esRefuerzo) return { tipo: "teclado" };
  return orden % 2 === 1 && orden % 5 !== 0 ? opciones() : { tipo: "teclado" };
}
