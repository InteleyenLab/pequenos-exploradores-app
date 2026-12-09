// Simula el diagnóstico de cada grado con tres tipos de estudiante: sabe todo, no sabe nada y se equivoca
import * as m from "../lib/motor.ts";
import { texto } from "../lib/fracciones.ts";
import { armarMapa, nivelesLiberados } from "../lib/grafo.ts";

let fallos = 0;
for (let g = 1; g <= 11; g++) {
  for (const modo of ["bien", "nose", "mal"] as const) {
    let peor = 0, suma = 0, cuantos = 0, sinTerminar = 0, nivel = 0;
    for (let semilla = 1; semilla <= 40; semilla++) {
      const e = m.iniciar(g, semilla * 977);
      let n = 0;
      while (!e.terminado && n < 80) {
        const it = m.actual(e)!;
        m.responder(e, modo === "nose" ? null : modo === "mal" ? "987654" : texto(it.respuesta));
        n++;
      }
      if (!e.terminado) sinTerminar++;
      peor = Math.max(peor, n); suma += n; cuantos++;
      nivel += nivelesLiberados(armarMapa(e.estados, []), m.GRADO_DE, g).actual;
    }
    const max = m.maximoDe(g);
    const ok = sinTerminar === 0 && peor <= max;
    if (!ok) fallos++;
    console.log(`${ok ? "OK " : "MAL"} ${String(g).padStart(2)}° ${modo.padEnd(5)} promedio ${(suma / cuantos).toFixed(1)} peor ${peor}/${max} nivel medio ${(nivel / cuantos).toFixed(1)}${sinTerminar ? ` SIN TERMINAR ${sinTerminar}` : ""}`);
  }
}
console.log(fallos ? `FALLOS: ${fallos}` : "TODO OK");
