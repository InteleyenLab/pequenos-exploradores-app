import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ARTICULOS_BLOG,
  AVISO_BORRADOR,
  AVISO_NO_MEDICO,
  BORRADOR_BLOG,
  articuloPorSlug,
} from "../lib/blog.ts";

test("blog: tiene 3 artículos publicados sobre pausas, sueño y pantallas", () => {
  assert.equal(BORRADOR_BLOG, false);
  assert.match(AVISO_BORRADOR, /borrador/i);
  assert.match(AVISO_BORRADOR, /directora/i);
  assert.match(AVISO_NO_MEDICO, /no reemplaza.*m[eé]dico/i);

  assert.equal(ARTICULOS_BLOG.length, 3);
  const slugs = new Set(ARTICULOS_BLOG.map((a) => a.slug));
  const temas = new Set(ARTICULOS_BLOG.map((a) => a.tema));
  assert.equal(slugs.size, 3);
  assert.deepEqual([...temas].sort(), ["Pantallas", "Pausas", "Sueño"]);

  for (const a of ARTICULOS_BLOG) {
    assert.ok(a.secciones.length >= 3, `${a.slug} debe tener al menos 3 secciones`);
    assert.ok(a.ideaClave.trim().length > 10, `${a.slug} debe tener idea clave`);
    assert.equal(articuloPorSlug(a.slug)?.titulo, a.titulo);
  }
  assert.equal(articuloPorSlug("no-existe"), undefined);
});

test("blog: textos propios, sin consejos médicos ni nombres de ciudad ni copias", () => {
  for (const a of ARTICULOS_BLOG) {
    const partes = [
      a.titulo,
      a.subtitulo,
      a.resumen,
      a.introduccion,
      a.ideaClave,
      ...a.secciones.flatMap((s) => [s.subtitulo, ...s.parrafos, ...(s.lista ?? [])]),
    ];
    const todo = partes.join(" ");
    assert.doesNotMatch(
      todo,
      /medicamento|dosis|receta m[eé]dica|diagn[oó]stico|terapia cl[ií]nica|pastilla|suplemento|melatonina/i,
      `${a.slug} no debe dar consejos médicos`,
    );
    assert.doesNotMatch(
      todo,
      /aprende\.org|pru[eé]bat|duolingo/i,
      `${a.slug} no debe copiar ni mencionar otros sitios`,
    );
    assert.doesNotMatch(
      todo,
      /bogot[aá]|medell[ií]n|cali|barranquilla|cartagena|bucaramanga|pereira|c[uú]cuta|santa marta|manizales|ibagu[eé]/i,
      `${a.slug} no debe mencionar ciudades`,
    );
  }

  const pausas = articuloPorSlug("pausas-activas");
  assert.equal(pausas?.enlaceUtil?.href, "/explorar/herramientas/cronometro");
});
