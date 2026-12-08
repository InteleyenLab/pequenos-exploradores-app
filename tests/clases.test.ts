import assert from "node:assert";
import { after, before, test } from "node:test";
import * as clases from "../lib/clases.ts";
import { pool } from "../lib/db.ts";
import * as escuela from "../lib/escuela.ts";
import type { Usuario } from "../lib/escuela.ts";

const u: Record<string, Usuario> = {};
const creadas: string[] = [];
let est: string;

async function persona(clave: string, rol: Usuario["rol"]) {
  const c = await escuela.crearCuenta(rol, `C ${clave}`);
  creadas.push(c.id);
  u[clave] = { id: c.id, rol, roles: [rol], name: `C ${clave}`, debeCambiarClave: false };
}
const hoy = new Date(Date.now() - 5 * 3600_000).toISOString().slice(0, 10);
const enUnaSemana = new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10);

before(async () => {
  await persona("dir", "direccion");
  await persona("coord", "coordinacion");
  await persona("docA", "docente");
  await persona("docB", "docente");
  await persona("papa", "acudiente");
  await persona("otro", "acudiente");
  await persona("alumno", "estudiante");
  await persona("otroAlumno", "estudiante");
  const r = await pool.query(
    `insert into estudiante (alias, grado, plan, cuenta_id, acudiente_id, docente_id, autorizado_en, autorizado_por, autorizacion_version, pagado_en, pagado_por)
     values ('ClaseUno', 7, 'Guía Virtual', $1, $2, $3, now(), $2, 'v1-2027', now(), $4) returning id`,
    [u.alumno.id, u.papa.id, u.docA.id, u.dir.id],
  );
  est = r.rows[0].id;
  await pool.query(`insert into pago (estudiante_id, mes) values ($1, date_trunc('month', now() at time zone 'America/Bogota'))`, [est]);
});

after(async () => {
  await pool.query(`delete from estudiante where id = $1`, [est]);
  await pool.query(`delete from auditoria where usuario_id = any($1)`, [creadas]);
  await pool.query(`delete from "user" where id = any($1)`, [creadas]);
  await pool.end();
});

test("la hora se guarda como hora de Colombia y las fechas falsas se rechazan", () => {
  assert.strictEqual(clases.fechaColombia("2027-01-15", "15:30").toISOString(), "2027-01-15T20:30:00.000Z");
  assert.strictEqual(clases.fechaColombia("2027-01-15", "23:30").toISOString(), "2027-01-16T04:30:00.000Z");
  assert.throws(() => clases.fechaColombia("2027-02-31", "10:00"), clases.DatoInvalido);
  assert.throws(() => clases.fechaColombia("", "10:00"), clases.DatoInvalido);
  assert.strictEqual(clases.enlaceSeguro(""), null);
  assert.strictEqual(clases.enlaceSeguro("https://meet.google.com/abc"), "https://meet.google.com/abc");
  assert.throws(() => clases.enlaceSeguro("javascript:alert(1)"), clases.DatoInvalido);
  assert.throws(() => clases.enlaceSeguro("http://zoom.us/1"), clases.DatoInvalido);
});

test("solo el docente asignado programa, registra y cancela", async () => {
  const datos = { estudianteId: est, fecha: enUnaSemana, hora: "16:00", tema: "Fracciones", enlace: "" };
  for (const quien of [u.docB, u.dir, u.coord, u.papa, u.alumno, null]) {
    await assert.rejects(clases.programarClase(pool, quien, datos), escuela.SinPermiso);
  }
  await assert.rejects(clases.programarClase(pool, u.docA, { ...datos, fecha: "2020-01-01" }), clases.DatoInvalido);
  const id = await clases.programarClase(pool, u.docA, datos);
  const cancelar = { estudianteId: est, claseId: id, quien: "escuela" };
  await assert.rejects(clases.cancelarClase(pool, u.docB, cancelar), escuela.SinPermiso);
  await clases.cancelarClase(pool, u.docA, cancelar);
  await assert.rejects(clases.cancelarClase(pool, u.docA, cancelar), clases.DatoInvalido);
});

test("regla de cancelación: 12 horas, 2 reposiciones al mes, 1 por salud", async () => {
  const sin = { aTiempo: 0, salud: 0 };
  const base = { quien: "familia" as const, aTiempo: false, salud: false, previas: sin };
  assert.strictEqual(clases.seRepone({ ...base, quien: "escuela" }), true);
  assert.strictEqual(clases.seRepone({ ...base, aTiempo: true }), true);
  assert.strictEqual(clases.seRepone({ ...base, aTiempo: true, previas: { aTiempo: 2, salud: 0 } }), false);
  assert.strictEqual(clases.seRepone(base), false);
  assert.strictEqual(clases.seRepone({ ...base, salud: true }), true);
  assert.strictEqual(clases.seRepone({ ...base, salud: true, previas: { aTiempo: 0, salud: 1 } }), false);

  // En la base: la tercera a tiempo del mismo mes ya no se repone, y el aviso tarde tampoco
  const mes = new Date(Date.now() + 70 * 86400_000).toISOString().slice(0, 7);
  const cancelarEn = async (dia: string, extra: { decision?: string; quien?: string } = {}) => {
    const claseId = await clases.programarClase(pool, u.docA, { estudianteId: est, fecha: `${mes}-${dia}`, hora: "16:00", tema: "Regla", enlace: "" });
    return clases.cancelarClase(pool, u.docA, { estudianteId: est, claseId, quien: "familia", ...extra });
  };
  assert.strictEqual(await cancelarEn("05"), true);
  assert.strictEqual(await cancelarEn("06"), true);
  assert.strictEqual(await cancelarEn("07"), false);
  assert.strictEqual(await cancelarEn("08", { decision: "reponer" }), true);
  assert.strictEqual(await cancelarEn("09", { quien: "escuela", decision: "contar" }), true);
  await assert.rejects(cancelarEn("10", { quien: "otro" }), clases.DatoInvalido);

  const pronto = await pool.query(
    `insert into clase (estudiante_id, docente_id, inicia_en, tema) values ($1, $2, now() + interval '2 hours', 'Tarde') returning id`,
    [est, u.docA.id],
  );
  assert.strictEqual(await clases.cancelarClase(pool, u.docA, { estudianteId: est, claseId: pronto.rows[0].id, quien: "familia" }), false);
  const familia = await clases.clasesDe(pool, u.papa, est);
  assert.strictEqual(familia.find((c) => c.id === pronto.rows[0].id)?.se_repone, false);
});

test("acudiente y estudiante nunca reciben la nota interna", async () => {
  await clases.registrarClase(pool, u.docA, {
    estudianteId: est, fecha: hoy, hora: "00:05", tema: "Suma de fracciones",
    notaInterna: "SECRETO-INTERNO", mensajeFamilia: "Trabajó muy bien.",
  });
  const equipo = await clases.clasesDe(pool, u.docA, est);
  assert.ok(equipo.some((c) => c.nota_interna === "SECRETO-INTERNO"));
  assert.ok((await clases.clasesDe(pool, u.coord, est)).some((c) => c.nota_interna === "SECRETO-INTERNO"));

  const familia = await clases.clasesDe(pool, u.papa, est);
  assert.ok(familia.some((c) => c.mensaje_familia === "Trabajó muy bien."));
  assert.ok(familia.every((c) => !("nota_interna" in c)));
  const alumno = await clases.clasesDe(pool, u.alumno, est);
  assert.ok(alumno.every((c) => !("nota_interna" in c) && !("mensaje_familia" in c)));

  await assert.rejects(clases.clasesDe(pool, u.otro, est), escuela.SinPermiso);
  await assert.rejects(clases.clasesDe(pool, u.docB, est), escuela.SinPermiso);
});

test("el resumen semanal no lleva notas internas y solo lo arma su docente", async () => {
  const texto = await clases.resumenSemanal(pool, u.docA, est);
  assert.match(texto, /ClaseUno/);
  assert.match(texto, /Suma de fracciones/);
  assert.match(texto, /Trabajó muy bien\./);
  assert.doesNotMatch(texto, /SECRETO-INTERNO/);
  for (const quien of [u.docB, u.papa, u.alumno, u.coord]) {
    await assert.rejects(clases.resumenSemanal(pool, quien, est), escuela.SinPermiso);
  }
});

test("el tablero es solo de dirección y coordinación", async () => {
  const fila = (await clases.tablero(pool, u.coord)).find((f) => f.id === est);
  assert.ok(fila?.ultima_clase);
  assert.strictEqual(clases.sinClaseReciente(fila!), false);
  assert.strictEqual(fila!.practicas_pendientes, 0);
  for (const quien of [u.docA, u.papa, u.alumno]) {
    await assert.rejects(clases.tablero(pool, quien), escuela.SinPermiso);
  }
});

test("enlaceSeguro solo acepta Google Meet y guardarEnlaceClase exige ser el docente asignado", async () => {
  assert.strictEqual(clases.enlaceSeguro(""), null);
  assert.strictEqual(clases.enlaceSeguro("   "), null);
  for (const valido of [
    "https://meet.google.com/abc",
    "https://meet.google.com/abc-defg-hij",
    "https://meet.google.com/abc-defg-hij?authuser=0",
    "https://meet.google.com/lookup/abcd1234",
  ]) {
    assert.strictEqual(clases.enlaceSeguro(valido), valido);
  }
  assert.strictEqual(clases.enlaceSeguro("HTTPS://MEET.GOOGLE.COM/abc-defg-hij"), "https://meet.google.com/abc-defg-hij");

  for (const invalido of [
    "https://zoom.us/j/123456",
    "http://meet.google.com/abc-defg-hij",
    "https://meet.google.com",
    "https://meet.google.com/",
    "https://meet.google.com/?authuser=0",
    "https://meet.google.com.evil.com/abc-defg-hij",
    "https://sub.meet.google.com/abc-defg-hij",
    "https://user:pass@meet.google.com/abc-defg-hij",
    "https://meet.google.com:8443/abc-defg-hij",
    "https://meet.google.com/..",
    "https://meet.google.com/new",
    "https://meet.google.com/NEW",
    "https://meet.google.com/new/",
    "https://meet.google.com/new?hs=122",
    "https://meet.google.com/" + "a".repeat(300),
  ]) {
    assert.throws(() => clases.enlaceSeguro(invalido), clases.DatoInvalido);
  }

  await assert.rejects(
    clases.programarClase(pool, u.docA, {
      estudianteId: est,
      fecha: enUnaSemana,
      hora: "18:00",
      tema: "Meet inválido",
      enlace: "https://zoom.us/j/123",
    }),
    clases.DatoInvalido,
  );

  const claseId = await clases.programarClase(pool, u.docA, {
    estudianteId: est,
    fecha: enUnaSemana,
    hora: "18:00",
    tema: "Con Meet",
    enlace: "https://meet.google.com/abc-defg-hij",
  });
  let guardada = (await clases.clasesDe(pool, u.docA, est)).find((c) => c.id === claseId);
  assert.strictEqual(guardada?.enlace, "https://meet.google.com/abc-defg-hij");

  for (const quien of [u.docB, u.dir, u.coord, u.papa, u.alumno, null, { ...u.docA, debeCambiarClave: true }]) {
    await assert.rejects(
      clases.guardarEnlaceClase(pool, quien, {
        estudianteId: est,
        claseId,
        enlace: "https://meet.google.com/xyz-uvwx-rst",
      }),
      escuela.SinPermiso,
    );
  }

  await assert.rejects(
    clases.guardarEnlaceClase(pool, u.docA, {
      estudianteId: est,
      claseId,
      enlace: "https://zoom.us/j/123",
    }),
    clases.DatoInvalido,
  );

  const nuevo = await clases.guardarEnlaceClase(pool, u.docA, {
    estudianteId: est,
    claseId,
    enlace: "https://meet.google.com/xyz-uvwx-rst",
  });
  assert.strictEqual(nuevo, "https://meet.google.com/xyz-uvwx-rst");
  guardada = (await clases.clasesDe(pool, u.docA, est)).find((c) => c.id === claseId);
  assert.strictEqual(guardada?.enlace, "https://meet.google.com/xyz-uvwx-rst");

  const aud = await pool.query(
    `select 1 from auditoria where usuario_id = $1 and accion = 'guardar_enlace_clase' and objeto = $2`,
    [u.docA.id, `estudiante:${est}`],
  );
  assert.ok(aud.rowCount && aud.rowCount >= 1);

  assert.strictEqual(await clases.guardarEnlaceClase(pool, u.docA, { estudianteId: est, claseId, enlace: "" }), null);
  guardada = (await clases.clasesDe(pool, u.docA, est)).find((c) => c.id === claseId);
  assert.strictEqual(guardada?.enlace, null);

  await clases.cancelarClase(pool, u.docA, { estudianteId: est, claseId, quien: "escuela" });
  await assert.rejects(
    clases.guardarEnlaceClase(pool, u.docA, {
      estudianteId: est,
      claseId,
      enlace: "https://meet.google.com/xyz-uvwx-rst",
    }),
    clases.DatoInvalido,
  );
});

test("V2: el enlace llega a estudiante y acudiente solo desde 10 minutos antes y nunca a otras cuentas", async () => {
  const ins = await pool.query(
    `insert into clase (estudiante_id, docente_id, inicia_en, tema, enlace)
     values ($1, $2, now() + interval '1 hour', 'Ventana V2', 'https://meet.google.com/sal-avdo-s10')
     returning id, inicia_en`,
    [est, u.docA.id],
  );
  const claseId = ins.rows[0].id as string;
  const inicio = (ins.rows[0].inicia_en as Date).getTime();

  // 11 minutos antes: estudiante y acudiente no reciben el enlace; la docente sí lo ve en la ficha
  const antes = inicio - 11 * 60_000;
  const cAlumAntes = (await clases.clasesDe(pool, u.alumno, est, antes)).find((c) => c.id === claseId)!;
  const cPapaAntes = (await clases.clasesDe(pool, u.papa, est, antes)).find((c) => c.id === claseId)!;
  const cDocAntes = (await clases.clasesDe(pool, u.docA, est, antes)).find((c) => c.id === claseId)!;
  assert.strictEqual(clases.puedeEntrarAClase(cDocAntes, antes), false);
  assert.strictEqual(cAlumAntes.enlace, null);
  assert.strictEqual(cAlumAntes.tiene_enlace, true);
  assert.strictEqual(cPapaAntes.enlace, null);
  assert.strictEqual(cPapaAntes.tiene_enlace, true);
  assert.strictEqual(cDocAntes.enlace, "https://meet.google.com/sal-avdo-s10");
  assert.strictEqual(cDocAntes.tiene_enlace, true);

  // Desde 10 minutos antes y durante la clase: los tres reciben el enlace
  for (const momento of [inicio - 10 * 60_000, inicio + 30 * 60_000]) {
    const cAlum = (await clases.clasesDe(pool, u.alumno, est, momento)).find((c) => c.id === claseId)!;
    const cPapa = (await clases.clasesDe(pool, u.papa, est, momento)).find((c) => c.id === claseId)!;
    const cDoc = (await clases.clasesDe(pool, u.docA, est, momento)).find((c) => c.id === claseId)!;
    assert.strictEqual(clases.puedeEntrarAClase(cDoc, momento), true);
    assert.strictEqual(cAlum.enlace, "https://meet.google.com/sal-avdo-s10");
    assert.strictEqual(cPapa.enlace, "https://meet.google.com/sal-avdo-s10");
    assert.strictEqual(cDoc.enlace, "https://meet.google.com/sal-avdo-s10");
  }

  // Otras cuentas (otro estudiante, otro acudiente, otro docente, sin sesión o con clave pendiente) nunca reciben el enlace
  for (const ajeno of [u.otroAlumno, u.otro, u.docB, null, { ...u.alumno, debeCambiarClave: true }]) {
    await assert.rejects(clases.clasesDe(pool, ajeno, est, inicio - 5 * 60_000), escuela.SinPermiso);
  }

  // Más de 2 horas después de iniciar ya no se envía ni habilita
  const tarde = inicio + 121 * 60_000;
  assert.strictEqual(clases.puedeEntrarAClase(cDocAntes, tarde), false);
  assert.strictEqual((await clases.clasesDe(pool, u.alumno, est, tarde)).find((c) => c.id === claseId)?.enlace, null);
  assert.strictEqual((await clases.clasesDe(pool, u.papa, est, tarde)).find((c) => c.id === claseId)?.enlace, null);

  // Si se cancela, tampoco se entrega aunque falten 5 minutos
  await clases.cancelarClase(pool, u.docA, { estudianteId: est, claseId, quien: "escuela" });
  const cincoAntes = inicio - 5 * 60_000;
  assert.strictEqual((await clases.clasesDe(pool, u.alumno, est, cincoAntes)).find((c) => c.id === claseId)?.enlace, null);
  assert.strictEqual((await clases.clasesDe(pool, u.papa, est, cincoAntes)).find((c) => c.id === claseId)?.enlace, null);
});

test("V2/V3: cálculo de próximo cambio y evento de calendario sin datos del menor ni Meet, solo con permiso", async () => {
  const ahora = Date.UTC(2027, 2, 10, 15, 0, 0);
  assert.strictEqual(
    clases.proximoCambioEntradaMs([{ estado: "programada", inicia_en: new Date(ahora + 15 * 60_000), tiene_enlace: true }], ahora),
    5 * 60_000,
  );
  assert.strictEqual(
    clases.proximoCambioEntradaMs([{ estado: "programada", inicia_en: new Date(ahora + 5 * 60_000), tiene_enlace: true }], ahora),
    125 * 60_000,
  );
  assert.strictEqual(
    clases.proximoCambioEntradaMs([{ estado: "programada", inicia_en: new Date(ahora + 5 * 60_000), tiene_enlace: false }], ahora),
    60_000,
  );
  assert.strictEqual(
    clases.proximoCambioEntradaMs([
      { estado: "cancelada", inicia_en: new Date(ahora + 5 * 60_000), tiene_enlace: true },
      { estado: "dada", inicia_en: new Date(ahora + 5 * 60_000), tiene_enlace: true },
      { estado: "programada", inicia_en: new Date(ahora - 121 * 60_000), tiene_enlace: true },
    ], ahora),
    null,
  );

  const ins = await pool.query(
    `insert into clase (estudiante_id, docente_id, inicia_en, tema, enlace, duracion_min)
     values ($1, $2, now() + interval '2 days', 'Ecuaciones lineales', 'https://meet.google.com/cal-endv-tre', 60)
     returning id`,
    [est, u.docA.id],
  );
  const claseId = ins.rows[0].id as string;

  for (const quien of [u.alumno, u.papa, u.docA, u.coord, u.dir]) {
    const ics = await clases.eventoCalendarioDe(pool, quien, claseId, "https://escuela.test", ahora);
    assert.ok(ics.includes("BEGIN:VCALENDAR"));
    assert.ok(ics.includes("BEGIN:VEVENT"));
    assert.ok(ics.includes(`UID:clase-${claseId}@exploradores`));
    assert.ok(ics.includes("DTSTART:"));
    assert.ok(ics.includes("DTEND:"));
    assert.ok(ics.includes("https://escuela.test/inicio"));
    assert.ok(ics.includes("Ecuaciones lineales"));
    assert.ok(!ics.includes("ClaseUno"));
    assert.ok(!ics.includes("meet.google.com"));
    assert.ok(!ics.includes("cal-endv-tre"));
  }

  for (const ajeno of [u.otroAlumno, u.otro, u.docB, null, { ...u.alumno, debeCambiarClave: true }]) {
    await assert.rejects(clases.eventoCalendarioDe(pool, ajeno, claseId, "https://escuela.test", ahora), escuela.SinPermiso);
  }
  await assert.rejects(clases.eventoCalendarioDe(pool, u.alumno, "clase-inexistente", "https://escuela.test", ahora), escuela.SinPermiso);

  await clases.cancelarClase(pool, u.docA, { estudianteId: est, claseId, quien: "escuela" });
  await assert.rejects(clases.eventoCalendarioDe(pool, u.alumno, claseId, "https://escuela.test", ahora), clases.DatoInvalido);
});
