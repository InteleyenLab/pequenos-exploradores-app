import fs from "node:fs";
import path from "node:path";
import { EXTRAS } from "../lib/habilidades.ts";
import { HILOS, hiloDe, PREREQUISITOS } from "../lib/grafo.ts";
import { leccionPrimariaDe } from "../lib/lecciones-primaria.ts";
import { ETAPAS, etapaDe } from "../lib/metodologia.ts";
import { crearItem, GRADO_DE, mostrar, SKILLS } from "../lib/motor.ts";
import { NUEVOS } from "../lib/temas.ts";

const OUT_MD = path.resolve("../plan/REVISION-TEMAS-NUEVOS.md");
const OUT_JSON = path.resolve("../plan/revision-temas-temp.json");

const temas = NUEVOS.map((s) => {
  const grado = GRADO_DE[s];
  const etapa = etapaDe(grado);
  const hilo = HILOS[hiloDe(s)];
  const ex = EXTRAS[s];
  const def = SKILLS[s];
  const reqs = PREREQUISITOS[s].map((r) => `${r} (${SKILLS[r]?.nombre ?? r})`);
  const item = crearItem(s, 7);
  const respuesta = mostrar(s, item.respuesta);
  const pasos = ex.pasos(item.datos, respuesta);
  const leccion = leccionPrimariaDe(s);
  return {
    skill: s,
    nombre: ex.nombre,
    grado,
    etapaId: etapa.id,
    etapaNombre: etapa.nombre,
    etapaVoz: etapa.voz,
    hilo,
    requisitos: reqs.length ? reqs.join(", ") : "Punto de partida",
    instruccion: ex.instruccion,
    ejemplo: item.texto,
    respuesta,
    pista: ex.pista,
    pasos,
    explicacion: ex.explicacion,
    ensenar: def.ensenar,
    leccionAnimada: leccion ? `Sí (${leccion.toca.manipulable.tipo})` : "Etapa media/avanzada (Descubre guiado)",
  };
});

const lineas = [
  "# Revisión docente: 100 temas nuevos de matemáticas (1° a 11°)",
  "",
  "Documento generado para que la docente revise cada tema nuevo antes de liberar la práctica por curso.",
  "Marca en cada fila si el tema **Va**, requiere **Cambiar**, y escribe tu **Observación**.",
  "",
  "## Cómo cambia la voz según la etapa",
  "",
  "| Etapa | Grados | Nombre | Voz pedagógica |",
  "|---|---|---|---|",
  ...Object.values(ETAPAS).map((e) => `| ${e.id} | ${e.grados[0]}° a ${e.grados[1]}° | ${e.nombre} | ${e.voz} |`),
  "",
  `**Total de temas nuevos:** ${temas.length} (35 de 1° a 5° cuentan además con lección animada interactiva).`,
  "",
];

const grados = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
for (const g of grados) {
  const delGrado = temas.filter((t) => t.grado === g);
  const etapa = etapaDe(g);
  lineas.push(`## Grado ${g}° — ${etapa.nombre} (${delGrado.length} temas)`);
  lineas.push("");
  for (const t of delGrado) {
    lineas.push(`### ${t.skill} · ${t.nombre}`);
    lineas.push(`- **Grado y etapa:** ${t.grado}° · ${t.etapaNombre} | **Pensamiento:** ${t.hilo}`);
    lineas.push(`- **Necesita antes:** ${t.requisitos}`);
    lineas.push(`- **Lección interactiva:** ${t.leccionAnimada}`);
    lineas.push(`- **Enunciado de ejemplo:** (${t.instruccion}) ${t.ejemplo} → **Respuesta:** \`${t.respuesta}\``);
    lineas.push(`- **Pista:** ${t.pista}`);
    lineas.push(`- **Pasos:** 1) ${t.pasos[0]} | 2) ${t.pasos[1]} | 3) ${t.pasos[2]}`);
    lineas.push(`- **Explicación para el estudiante:** ${t.explicacion}`);
    lineas.push(`- **Guía docente:** ${t.ensenar}`);
    lineas.push(`- **Revisión:** [ ] Va   [ ] Cambiar   **Observación:** ___________________________`);
    lineas.push("");
  }
}

fs.writeFileSync(OUT_MD, lineas.join("\n"), "utf8");
fs.writeFileSync(OUT_JSON, JSON.stringify({ etapas: Object.values(ETAPAS), temas }, null, 2), "utf8");
console.log(`Generado ${OUT_MD} con ${temas.length} temas.`);
