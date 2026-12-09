import Link from "next/link";
import { redirect } from "next/navigation";
import { pool } from "../../../lib/db.ts";
import { fichaDe } from "../../../lib/diagnostico.ts";
import { SinPermiso } from "../../../lib/escuela.ts";
import { crearItem, GRADO_DE, mostrar, SKILLS, type SkillId } from "../../../lib/motor.ts";
import { listosParaAprender, nivelPorHilo } from "../../../lib/grafo.ts";
import { mapaDe, tareasDe } from "../../../lib/practica.ts";
import { PASOS, paso, ROLES } from "../../../lib/reglas.ts";
import { usuarioActual } from "../../../lib/sesion.ts";
import { ClasesDeLaFicha } from "../../clases/vistas.tsx";
import { asignarPractica, cambiarPractica, quitarPractica } from "../../acciones.ts";
import { Grafo } from "../../componentes/grafo.tsx";
import { Expresion } from "../../componentes/mate.tsx";
import { MenuUsuario } from "../../componentes/menu-usuario.tsx";
import { BotonImprimir } from "./imprimir.tsx";

const nombreSkill = (s: SkillId) => SKILLS[s].nombre;
const GRADOS = Array.from({ length: 11 }, (_, i) => i + 1);
const OpcionesDeTema = () =>
  GRADOS.map((g) => (
    <optgroup key={g} label={`Grado ${g}°`}>
      {(Object.keys(SKILLS) as SkillId[]).filter((s) => GRADO_DE[s] === g).map((s) => <option key={s} value={s}>{nombreSkill(s)}</option>)}
    </optgroup>
  ));

export default async function FichaEstudiante({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tanda?: string; vista?: string }>;
}) {
  const u = await usuarioActual();
  if (!u) redirect("/entrar");
  if (u.debeCambiarClave) redirect("/clave");

  const { id } = await params;
  const { tanda: tandaRaw, vista } = await searchParams;
  const tanda = Math.max(0, Number.parseInt(tandaRaw ?? "0", 10) || 0);

  let ficha;
  try {
    ficha = await fichaDe(pool, u, id);
  } catch (e) {
    if (e instanceof SinPermiso) redirect("/sin-permiso");
    throw e;
  }
  const tareas = await tareasDe(pool, u, id);
  const { mapa, grado } = await mapaDe(pool, u, id);
  const listos = listosParaAprender(mapa, GRADO_DE, grado);

  const est = ficha.estudiante;
  const marca = est.grado <= 5 ? "Pequeños Exploradores" : "Exploradores";
  const pasoEst = paso(est);
  const volverADocente = u.roles.includes("direccion") && u.roles.includes("docente") && (vista === "docente" || ficha.puedeEditar);
  const volverHref = volverADocente ? "/inicio?vista=docente" : "/inicio";
  const rolVisible = volverADocente ? "docente" : u.rol;

  const d = ficha.diagnostico;
  const r = d?.resumen ?? null;
  const foco = r ? (r.empezar.length ? r.empezar : r.pendientes.slice(0, 2)) : [];

  const grupo = (titulo: string, clase: string, lista: SkillId[]) =>
    lista.length > 0 && (
      <div className={`grupo ${clase}`}>
        <h3>{titulo}</h3>
        <ul>
          {lista.map((s) => (
            <li key={s}>{nombreSkill(s)}</li>
          ))}
        </ul>
      </div>
    );

  return (
    <>
      <header className="top no-imprimir">
        <img src="/img/logo.png" width={651} height={160} alt="Escuela Pequeños Exploradores" />
        <div className="quien">
          <MenuUsuario nombre={u.name} rol={ROLES[rolVisible]} enlaces={[{ href: "/inicio", texto: "Inicio" }, { href: "/clave", texto: "Cambiar mi clave" }]} />
        </div>
      </header>
      <main className="contenido">
        <div className="barra no-imprimir">
          <Link href={volverHref}>← Volver</Link>
          <BotonImprimir />
        </div>

        <section className="banda">
          <h1>Ficha de {est.alias}</h1>
          <p>{marca} · {est.grado}° · Plan {est.plan} · {est.docente ?? "Sin docente"}</p>
          <span className={`insignia ${pasoEst}`}>{PASOS[pasoEst]}</span>
        </section>

        <nav className="atajos no-imprimir" aria-label="Secciones de la ficha">
          <a href="#diagnostico">🧭 Diagnóstico</a>
          <a href="#mapa">🕸️ Mapa</a>
          <a href="#practica">✏️ Práctica</a>
          <a href="#agenda">📅 Agenda y clases</a>
        </nav>
        <span id="diagnostico" />

        {!ficha.tieneDiagnostico ? (
          <section className="tarjeta">
            <h2>Sin diagnóstico para este grado</h2>
            <p>Asigna la práctica según lo que veas en clase.</p>
          </section>
        ) : (!d || !d.terminado) && (
          <section className="tarjeta">
            <h2>{d ? "Diagnóstico a medias" : "Sin diagnóstico"}</h2>
            <p>
              {ficha.puedeEmpezar
                ? "Puede responderlo aquí contigo o desde su rol de estudiante."
                : `Antes de empezar: ${PASOS[pasoEst].toLowerCase()}.`}
            </p>
            {ficha.puedeEditar && ficha.puedeEmpezar && (
              <Link className="btn naranja no-imprimir" href={`/diagnostico/${est.id}`}>
                {d ? "Continuar diagnóstico" : "Aplicar diagnóstico"}
              </Link>
            )}
          </section>
        )}

        {d && r && (
          <>
            <section className="tarjeta destacado">
              <h2>{d.empezarConGuia.length ? "Empezar por aquí" : "Sin vacíos detectados hasta ahora"}</h2>
              {d.empezarConGuia.length ? (
                <ul className="simple">
                  {d.empezarConGuia.map((item) => (
                    <li key={item.skill}>
                      <strong>{item.nombre}</strong>
                      <p>{item.ensenar}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>{d.terminado ? "Resolvió bien lo evaluado." : "Faltan preguntas por responder."}</p>
              )}
            </section>

            <div className="grupos">
              {grupo("Por reforzar", "mal", r.vacios)}
              {grupo("Lo resolvió", "bien", r.dominados)}
              {grupo("Se supone (no se preguntó)", "", r.supuestos)}
              {grupo("Sin evaluar", "", r.pendientes)}
            </div>

            {d.fallos.length > 0 && (
              <section className="tarjeta">
                <h2>En qué se equivocó</h2>
                <div className="tabla">
                  <table>
                    <thead>
                      <tr>
                        <th>Ejercicio</th>
                        <th>Respondió</th>
                        <th>Correcta</th>
                        <th>Posible causa</th>
                      </tr>
                    </thead>
                    <tbody>
                      {d.fallos.map((x, i) => (
                        <tr key={i}>
                          <td><Expresion texto={x.texto} /></td>
                          <td data-t="Respondió"><Expresion texto={x.dada} /></td>
                          <td data-t="Correcta"><Expresion texto={x.esperada} /></td>
                          <td data-t="Posible causa">{x.causa || (x.dada === "No sé" ? "No lo intentó" : "Revisar en clase")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {foco.length > 0 && (
              <section className="tarjeta">
                <h2>Ejercicios para la clase</h2>
                {foco.slice(0, 3).map((s) => (
                  <div key={s}>
                    <h3>{nombreSkill(s)}</h3>
                    <ol className="ejercicios">
                      {[0, 1, 2, 3].map((i) => {
                        const it = crearItem(s, (d.semilla + 100003 * (tanda * 4 + i + 1)) >>> 0);
                        return (
                          <li key={i}>
                            <span><Expresion texto={it.texto} /></span>
                            <span className="clave">R: <Expresion texto={mostrar(it.skill, it.respuesta)} /></span>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                ))}
                <Link
                  className="btn claro no-imprimir"
                  href={`/estudiante/${est.id}?tanda=${tanda + 1}${volverADocente ? "&vista=docente" : ""}`}
                >
                  Otros ejercicios
                </Link>
              </section>
            )}
          </>
        )}

        <section id="mapa" className="tarjeta">
          <h2>Mapa de conocimiento</h2>
          <ul className="niveles">
            {nivelPorHilo(mapa, GRADO_DE).map((n) => (
              <li key={n.hilo}>
                <strong>{n.nombre}</strong>
                <span>{n.hasta ? `Firme hasta ${n.hasta}°` : "Sin evidencia"}</span>
                {n.porReforzar.length > 0 && <small>Reforzar: {n.porReforzar.map(nombreSkill).join(", ")}</small>}
              </li>
            ))}
          </ul>
          {listos.length > 0 && <p><strong>Listo para aprender:</strong> {listos.slice(0, 6).map(nombreSkill).join(" · ")}</p>}
          <p className="nota">Verde: lo sabe. Rojo: por reforzar. Gris: sin comprobar. Sale del diagnóstico y de las prácticas terminadas.</p>
          <div className="no-imprimir"><Grafo mapa={mapa} /></div>
        </section>

        <section id="practica" className="tarjeta">
          <h2>Práctica asignada</h2>
          {tareas.length ? (
            <ul className="simple">
              {tareas.map((t) => (
                <li key={t.id}>
                  <strong>{t.nombre}</strong>
                  {t.automatica && <> <span className="insignia docente">Automática</span></>}
                  <span className="nota">
                    {" "}
                    {t.resueltos}/{t.total} resueltos · {t.aciertos} correctos
                    {t.iniciada && t.resueltos === 0 ? " · en curso" : ""}
                  </span>
                  {t.fallos.map((x) => (
                    <div key={x.orden}>
                      <p className="nota">
                        Falló <Expresion texto={x.enunciado} />: respondió <Expresion texto={x.dada} />, era <Expresion texto={x.esperada} />. {x.causa ?? ""}
                      </p>
                      {x.refuerzo && (
                        <p className="nota">
                          {x.refuerzo.correcta ? (
                            <>
                              Refuerzo sin ayuda (<Expresion texto={x.refuerzo.enunciado} />): acertó (<Expresion texto={x.refuerzo.dada} />).
                            </>
                          ) : (
                            <>
                              Refuerzo sin ayuda (<Expresion texto={x.refuerzo.enunciado} />): respondió <Expresion texto={x.refuerzo.dada} />, era <Expresion texto={x.refuerzo.esperada} />. {x.refuerzo.causa ?? ""}
                            </>
                          )}
                        </p>
                      )}
                    </div>
                  ))}
                  {ficha.puedeEditar && ficha.puedeEmpezar && !t.iniciada && (
                    <div className="acciones-fila no-imprimir">
                      <form className="acciones-fila" action={cambiarPractica}>
                        <input type="hidden" name="estudianteId" value={est.id} />
                        <input type="hidden" name="tareaId" value={t.id} />
                        <select name="habilidad" defaultValue={t.habilidad} aria-label="Cambiar tema de la práctica">
                          <OpcionesDeTema />
                        </select>
                        <button className="btn claro">Cambiar tema</button>
                      </form>
                      <form action={quitarPractica}>
                        <input type="hidden" name="estudianteId" value={est.id} />
                        <input type="hidden" name="tareaId" value={t.id} />
                        <button className="btn claro">Quitar</button>
                      </form>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="nota">Sin práctica asignada.</p>
          )}
          {ficha.puedeEditar && ficha.puedeEmpezar && (
            <form className="acciones-fila no-imprimir" action={asignarPractica}>
              <input type="hidden" name="estudianteId" value={est.id} />
              <label className="campo">
                <span>Tema</span>
                <select name="habilidad" defaultValue={foco[0] ?? "N1"}>
                  <OpcionesDeTema />
                </select>
              </label>
              <button className="btn naranja">Asignar 5 ejercicios</button>
            </form>
          )}
        </section>

        <ClasesDeLaFicha
          u={u}
          estudianteId={est.id}
          plan={est.plan}
          cupo={est.clases_mes}
          puedeEditar={ficha.puedeEditar && !!est.autorizado_en}
          puedeAgendar={ficha.puedeEditar && ficha.puedeEmpezar}
        />
      </main>
    </>
  );
}
