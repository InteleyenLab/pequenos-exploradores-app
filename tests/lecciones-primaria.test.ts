import assert from "node:assert/strict";
import { test } from "node:test";
import { EXTRAS } from "../lib/habilidades.ts";
import {
  LECCIONES_PRIMARIA,
  leccionPrimariaDe,
  puedeVerLeccion,
  SKILLS_LECCION_PRIMARIA,
} from "../lib/lecciones-primaria.ts";
import { crearItem, GRADO_DE, mostrar, SKILLS, type SkillId } from "../lib/motor.ts";
import { armarMuestraLeccion, calificarMuestra, resolverSkill } from "../lib/muestra.ts";
import { NUEVOS } from "../lib/temas.ts";

test("calidad 50 semillas: los 100 temas nuevos sin ambigüedades, sin fracciones sin simplificar y con pasos completos", () => {
  const ciudadProhibida = /medell[ií]n/i;
  for (const skill of NUEVOS) {
    const s = skill as SkillId;
    const grado = GRADO_DE[s];
    const ex = EXTRAS[skill];

    assert.doesNotMatch(`${ex.nombre} ${ex.explicacion} ${ex.pista} ${ex.ensenar}`, ciudadProhibida, skill);
    if (grado <= 3) {
      assert.doesNotMatch(`${ex.explicacion} ${ex.pista} ${ex.instruccion}`, /\b(inviert\w*|pictograma|como m[ií]nimo)\b/i, skill);
    }

    for (let sem = 1; sem <= 50; sem++) {
      const it = crearItem(s, sem);
      const resStr = mostrar(s, it.respuesta);
      const pasos = ex.pasos(it.datos, resStr);
      assert.doesNotMatch(it.texto, /NaN|undefined|null|\+\s*-|−\s*-|2π\/4|2π\/6|3π\/6|3π\/3|2π\/2/, `${skill} s=${sem}`);
      assert.doesNotMatch(it.texto, ciudadProhibida, `${skill} s=${sem}`);
      assert.ok(it.errores.length >= 2, `${skill} s=${sem} debe tener al menos 2 errores típicos`);
      assert.ok(pasos.some((p) => p.includes(resStr)), `${skill} s=${sem} debe mostrar la respuesta en los pasos`);
      if (it.texto.includes("horas") && !it.texto.includes("km/h")) {
        assert.doesNotMatch(pasos.join(" "), /\bd[ií]as\b/i, `${skill} s=${sem} mezcla horas y días`);
      }
    }
  }
});

test("lecciones animadas: los 35 temas nuevos de 1° a 5° tienen lección propia completa y sin emojis", () => {
  const nuevosPrimaria = NUEVOS.filter((s) => GRADO_DE[s as SkillId] <= 5);
  assert.equal(nuevosPrimaria.length, 35);
  assert.equal(SKILLS_LECCION_PRIMARIA.length, 35);

  const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  for (const s of nuevosPrimaria) {
    const lec = leccionPrimariaDe(s);
    assert.ok(lec, `Falta lección animada para ${s}`);
    assert.equal(lec.grado, GRADO_DE[s as SkillId]);
    assert.equal(lec.descubre.pasos.length, 3);
    assert.ok(lec.mira.guia.length > 10 && lec.mira.destacado.length > 5);
    assert.ok(lec.toca.guiaInicio.length > 10 && lec.toca.guiaLogro.length > 10);
    const todo = [
      lec.titulo,
      lec.mira.guia,
      lec.mira.destacado,
      lec.toca.guiaInicio,
      lec.toca.guiaLogro,
      lec.toca.metaTexto,
      ...lec.descubre.pasos,
      lec.descubre.regla,
    ].join(" ");
    assert.doesNotMatch(todo, emojiRe, `${s} no debe contener emojis`);
    assert.doesNotMatch(todo, /medell[ií]n/i, `${s} no debe mencionar ciudad`);
  }
  assert.equal(Object.keys(LECCIONES_PRIMARIA).length, 35);
});

test("permisos de lecciones animadas: equipo ve todas, estudiante solo hasta su grado, acudiente denegado", () => {
  assert.equal(puedeVerLeccion(["docente"], null, 5), true);
  assert.equal(puedeVerLeccion(["coordinacion"], null, 1), true);
  assert.equal(puedeVerLeccion(["direccion"], null, 4), true);

  assert.equal(puedeVerLeccion(["estudiante"], 3, 2), true);
  assert.equal(puedeVerLeccion(["estudiante"], 3, 3), true);
  assert.equal(puedeVerLeccion(["estudiante"], 3, 4), false);
  assert.equal(puedeVerLeccion(["estudiante"], null, 1), false);

  assert.equal(puedeVerLeccion(["acudiente"], null, 1), false);
  assert.equal(puedeVerLeccion([], null, 1), false);
});

test("muestra de lecciones: las 142 habilidades arman ejemplo y 2 retos sin filtrar respuestas", () => {
  const todas = Object.keys(SKILLS) as SkillId[];
  assert.equal(todas.length, 142);

  assert.equal(resolverSkill("f5a"), "F5a");
  assert.equal(resolverSkill("s2b"), "S2b");
  assert.equal(resolverSkill("e2n"), "E2n");
  assert.equal(resolverSkill("NOEXISTE"), null);

  for (const skill of todas) {
    const m = armarMuestraLeccion(skill, 101);
    assert.equal(m.skill, skill);
    assert.equal(m.retos.length, 2, `${skill} debe tener 2 retos`);
    assert.ok(m.ejemplo.pasos.length >= 1, `${skill} debe tener pasos en el ejemplo`);
    assert.ok(m.ejemplo.explicacion.length > 5, `${skill} debe tener explicación`);

    const textosRetos = new Set(m.retos.map((r) => r.texto));
    assert.ok(!textosRetos.has(m.ejemplo.texto), `${skill} repite el texto del ejemplo en los retos`);

    for (const r of m.retos) {
      assert.equal("respuesta" in r, false, `${skill} no debe exponer respuesta`);
      assert.equal("esperada" in r, false, `${skill} no debe exponer esperada`);
      const item = crearItem(skill, r.semilla);
      const correctaStr = mostrar(skill, item.respuesta);

      const ok = calificarMuestra(skill, r.semilla, correctaStr, 0);
      assert.equal(ok.fase, "acierto", `${skill} debe aceptar ${correctaStr}`);
      assert.equal(ok.correcta, true);
      assert.equal(ok.esperada, null);

      // Respuesta equivocada garantizada
      const equivocada = String(item.respuesta.n + 97);
      const falla1 = calificarMuestra(skill, r.semilla, equivocada, 0);
      assert.equal(falla1.fase, "pista", `${skill} primer fallo debe dar pista`);
      assert.equal(falla1.correcta, false);
      assert.equal(falla1.esperada, null, `${skill} primer fallo no debe revelar la respuesta`);
      assert.ok(falla1.pista && falla1.pista.length > 5, `${skill} debe dar texto de pista`);

      const falla2 = calificarMuestra(skill, r.semilla, equivocada, 1);
      assert.equal(falla2.fase, "solucion", `${skill} segundo fallo debe dar solución`);
      assert.equal(falla2.correcta, false);
      assert.equal(falla2.esperada, correctaStr);
      assert.ok(falla2.pasos.length >= 1, `${skill} debe dar pasos en solución`);
    }
  }
});
