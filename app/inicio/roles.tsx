// Las pantallas de los adultos. Cada una abre con lo que hay que hacer ahora.
import Link from "next/link";
import type { ReactNode } from "react";
import { clasesDe, fechaLarga, proximas, proximoCambioEntradaMs, puedeEntrarAClase, type Clase } from "../../lib/clases.ts";
import { pool } from "../../lib/db.ts";
import { listarCuentas, listarPorRol, type Estudiante, type Usuario } from "../../lib/escuela.ts";
import { tieneDiagnostico } from "../../lib/motor.ts";
import { historialDePagos, mesActual, mesVecino, nombreMes, usoDelMes } from "../../lib/pagos.ts";
import { avanceDeNiveles, juegoDe } from "../../lib/practica.ts";
import { buzon } from "../../lib/buzon.ts";
import { conexiones } from "../../lib/presencia.ts";
import { diaEnColombia } from "../../lib/racha.ts";
import { ROLES } from "../../lib/reglas.ts";
import { AUTORIZACION, CLASES_MAX, CLASES_MIN, PASOS, PLANES, PLAN_FAMILIA, incluyeDe, nombreExplorador, paso, pesos, precioDe, precioExplorador, puedeEmpezar, type Paso } from "../../lib/reglas.ts";
import { urlWhatsApp } from "../../lib/whatsapp.ts";
import { asignarDocente, autorizar, borrarDatos, cambiarPlan, cambiarClases, marcarMensaje, marcarPago, permitirIA, retirarAutorizacion } from "../acciones.ts";
import { FormClase, RefrescarAgenda } from "../clases/formularios.tsx";
import { AvanceFamilia } from "../clases/vistas.tsx";
import { enlaceWhatsApp } from "../clases/whatsapp.ts";
import { Buscador } from "../componentes/buscador.tsx";
import { ClavePerdida, Inscripcion, NuevaCoordinacion, NuevoDocente, RolDoble, Selector } from "./formularios.tsx";

export const Insignia = ({ e }: { e: Estudiante }) => <span className={`insignia ${paso(e)}`}>{PASOS[paso(e)]}</span>;
export const Banda = ({ titulo, texto, children }: { titulo: string; texto: string; children?: ReactNode }) => (
  <section className="banda"><h1>{titulo}</h1><p>{texto}</p>{children}</section>
);

// "Hoy", "Mañana" o "En 3 días", contando días de Colombia
function cuando(fecha: Date): string {
  const dias = Math.round((Date.parse(diaEnColombia(fecha)) - Date.parse(diaEnColombia())) / 86400_000);
  return dias === 0 ? "Hoy" : dias === 1 ? "Mañana" : dias < 0 ? "Ya pasó" : `En ${dias} días`;
}

const Cifras = ({ estudiantes }: { estudiantes: Estudiante[] }) => (
  <div className="cifras">
    {(Object.keys(PASOS) as Paso[]).map((p) => (
      <div key={p} className={`cifra ${p}`}><strong>{estudiantes.filter((e) => paso(e) === p).length}</strong><span>{PASOS[p]}</span></div>
    ))}
  </div>
);

const filtrosPaso = Object.entries(PASOS) as [string, string][];
const planes = Object.keys(PLANES);
const opcionesClases: [string, string][] = Array.from({ length: CLASES_MAX - CLASES_MIN + 1 }, (_, i) => [String(CLASES_MIN + i), `${CLASES_MIN + i} clases`]);

const Pendientes = ({ n, children }: { n: number; children: ReactNode }) => (
  <section className={n ? "tarjeta destacado" : "tarjeta al-dia"}>
    <h2>{n ? `Por hacer (${n})` : "✅ Todo al día"}</h2>
    {n ? <ul className="pendientes">{children}</ul> : <p className="nota">No hay nada pendiente.</p>}
  </section>
);

const Pago = ({ e, mes }: { e: Estudiante; mes: string }) => (
  <form action={marcarPago}>
    <input type="hidden" name="id" value={e.id} />
    <input type="hidden" name="mes" value={mes} />
    <input type="hidden" name="pagado" value={e.mes_pagado ? "no" : "si"} />
    <button className={e.mes_pagado ? "btn claro" : "btn"}>
      {e.mes_pagado ? "Quitar pago" : "Confirmar pago"} de {nombreMes(mes).split(" ")[0]}
    </button>
  </form>
);

export async function Direccion({ u, estudiantes }: { u: Usuario; estudiantes: Estudiante[] }) {
  const [docentes, acudientes, cuentas, pagos, enLinea, cajon] = await Promise.all([
    listarPorRol(pool, u, "docente"),
    listarPorRol(pool, u, "acudiente"),
    listarCuentas(pool, u),
    historialDePagos(pool, u),
    conexiones(pool, u),
    buzon(pool, u),
  ]);
  const usos = await Promise.all(estudiantes.map(async (e) => usoDelMes(await clasesDe(pool, u, e.id), e.plan, undefined, e.clases_mes)));
  const mes = mesActual();
  const opcionesDocente: [string, string][] = [["", "Sin asignar"], ...docentes.map((d) => [d.id, d.name] as [string, string])];
  // Quien ya está listo pero debe el mes en curso también queda por cobrar
  const pendientes = estudiantes.filter((e) => paso(e) !== "listo" || !e.mes_pagado);
  const alDia = estudiantes.filter((e) => e.mes_pagado).length;

  return (
    <>
      <Banda titulo={`Hola, ${u.name}`} texto={`${estudiantes.length} estudiantes · ${alDia} con ${nombreMes(mes).split(" ")[0]} pagado`} />
      <nav className="atajos" aria-label="Accesos rápidos">
        <a href="#nuevo">➕ Inscribir</a>
        <a href="#estudiantes">🧒 Estudiantes</a>
        <a href="#nuevo">👩‍🏫 Docentes y claves</a>
        <a href="#buzon">📬 Buzón{cajon.nuevos ? ` (${cajon.nuevos})` : ""}</a>
        <a href="#conexiones">🟢 Conectados</a>
        <a href="#seguimiento">📊 Seguimiento</a>
      </nav>

      <Pendientes n={pendientes.length}>
        {pendientes.map((e) => {
          const p = paso(e);
          return (
            <li key={e.id}>
              <div>
                <strong>{e.alias} · {e.grado}°</strong>
                <span className="nota">
                  {p === "autorizacion" ? "La familia no ha autorizado" : p === "pago" ? "Falta confirmar el pago" : p === "docente" ? "Falta asignarle docente" : "Falta este mes (plazo hasta el 5)"}
                </span>
              </div>
              {p === "autorizacion" ? (
                <a className="btn claro" target="_blank" rel="noopener noreferrer" href={enlaceWhatsApp(`Hola, ${e.acudiente}. Para que ${e.alias} pueda empezar, entra a la plataforma de la escuela y completa la autorización de datos.`)}>
                  Recordar por WhatsApp
                </a>
              ) : p === "docente" ? (
                <form action={asignarDocente}>
                  <input type="hidden" name="id" value={e.id} />
                  <Selector name="docente" etiqueta="Elegir docente" valor="" opciones={opcionesDocente} />
                </form>
              ) : (
                <Pago e={e} mes={mes} />
              )}
            </li>
          );
        })}
      </Pendientes>

      <Cifras estudiantes={estudiantes} />

      <section id="estudiantes" className="bloque">
        <h2>Estudiantes</h2>
        <Buscador filtros={filtrosPaso}>
          {estudiantes.map((e, i) => (
            <details key={e.id} className="tarjeta plegable" data-busca={`${e.alias} ${e.acudiente} ${e.docente ?? ""}`} data-grupo={paso(e)}>
              <summary>
                <strong>{e.alias} · {e.grado}°</strong>
                <Insignia e={e} />
                <span className="nota">Plan {e.plan} · {e.mes_pagado ? "mes pagado" : "mes sin pagar"} · {usos[i]}</span>
              </summary>
              <p className="nota">Acudiente: {e.acudiente}{e.autorizacion_retirada_en ? " · retiró la autorización" : ""}</p>
              <div className="fila-adm">
                <form action={cambiarPlan}>
                  <input type="hidden" name="id" value={e.id} />
                  <Selector name="plan" etiqueta="Plan" valor={e.plan} opciones={planes.map((p) => [p, p])} />
                </form>
                {PLANES[e.plan].conDocente && (
                  <form action={cambiarClases}>
                    <input type="hidden" name="id" value={e.id} />
                    <Selector name="clases" etiqueta={`Al mes: ${pesos(precioDe(e.plan, e.clases_mes))}`} valor={String(e.clases_mes)} opciones={opcionesClases} />
                  </form>
                )}
                <form action={asignarDocente}>
                  <input type="hidden" name="id" value={e.id} />
                  <Selector name="docente" etiqueta="Docente" valor={e.docente_id ?? ""} opciones={opcionesDocente} />
                </form>
                <Pago e={e} mes={mes} />
                <Link className="btn claro" href={`/estudiante/${e.id}`}>Ver ficha</Link>
              </div>
              <details>
                <summary>Pagos de otros meses</summary>
                <ul className="simple">
                  {pagos.filter((p) => p.estudiante_id === e.id).map((p) => <li key={p.mes}>{nombreMes(p.mes)}</li>)}
                </ul>
                {[mesVecino(mes, -1), mesVecino(mes, 1)].map((m) => {
                  const pagado = pagos.some((p) => p.estudiante_id === e.id && p.mes === m);
                  return (
                    <form key={m} action={marcarPago}>
                      <input type="hidden" name="id" value={e.id} />
                      <input type="hidden" name="mes" value={m} />
                      <input type="hidden" name="pagado" value={pagado ? "no" : "si"} />
                      <button className="enlace">{pagado ? "Quitar" : "Confirmar"} {nombreMes(m)}</button>
                    </form>
                  );
                })}
              </details>
              <details className="datos-adm">
                <summary>Datos del estudiante</summary>
                <a className="enlace" href={`/estudiante/${e.id}/datos`} download>Descargar copia de sus datos</a>
                <FormClase accion={borrarDatos} boton="Borrar para siempre" claseBoton="btn claro">
                  <input type="hidden" name="id" value={e.id} />
                  <p className="nota">Borra sus prácticas, clases, pagos y cuentas. No se puede deshacer.</p>
                  <label className="campo">
                    <span>Escribe {e.alias} para confirmar</span>
                    <input name="confirmacion" autoComplete="off" required />
                  </label>
                </FormClase>
              </details>
            </details>
          ))}
        </Buscador>
      </section>

      <section id="nuevo" className="bloque">
        <h2>Inscribir, equipo y claves</h2>
        <div className="tres">
          <Inscripcion planes={planes} acudientes={acudientes.map((a) => [a.id, a.name])} />
          <NuevoDocente docentes={docentes.map((d) => `${d.name} (${d.username})`)} />
          <NuevaCoordinacion personas={cuentas.filter((c) => c.rol === "coordinacion").map((c) => `${c.name} (${c.username})`)} />
          <ClavePerdida cuentas={cuentas.map((c) => [c.id, `${c.name} (${c.username})`])} />
        </div>
        <RolDoble activo={u.roles.includes("docente")} />
      </section>
      <section className="bloque" id="buzon">
        <div className="tarjeta">
          <h2>📬 Buzón de la página {cajon.nuevos > 0 && <span className="insignia-buzon">{cajon.nuevos} {cajon.nuevos === 1 ? "nuevo" : "nuevos"}</span>}</h2>
          {cajon.mensajes.length === 0 ? (
            <p className="nota">Aún no llegan mensajes desde el formulario de contacto.</p>
          ) : (
            <ul className="lista-buzon">
              {cajon.mensajes.map((m) => {
                const esCorreo = m.contacto.includes("@");
                const digitos = m.contacto.replace(/\D/g, "");
                return (
                  <li key={m.id} className={m.estado === "nuevo" ? "mensaje nuevo" : "mensaje"}>
                    <div className="mensaje-cabecera">
                      <strong>{m.nombre}</strong>
                      <span className="nota">{fechaLarga(m.creado_en)}</span>
                      {m.estado === "nuevo" ? <span className="etiqueta-nuevo">Nuevo</span> : <span className="etiqueta-ok">Atendido</span>}
                    </div>
                    <p className="nota">{m.grado} · {m.materia} · {m.interes}</p>
                    {m.mensaje && <p className="mensaje-texto">{m.mensaje}</p>}
                    <div className="mensaje-acciones">
                      {esCorreo
                        ? <a className="btn claro" href={`mailto:${m.contacto}`}>Responder: {m.contacto}</a>
                        : <a className="btn claro" href={`https://wa.me/${digitos.length === 10 ? "57" + digitos : digitos}`} target="_blank" rel="noopener noreferrer">Escribir a {m.contacto}</a>}
                      <form action={marcarMensaje}>
                        <input type="hidden" name="id" value={m.id} />
                        <input type="hidden" name="atendido" value={m.estado === "nuevo" ? "si" : "no"} />
                        <button className="btn claro">{m.estado === "nuevo" ? "Marcar atendido" : "Volver a nuevo"}</button>
                      </form>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
      <section className="bloque" id="conexiones">
        <div className="tarjeta">
          <h2><span className="punto-linea en-linea" aria-hidden="true" /> Conectados ahora ({enLinea.conectados.length})</h2>
          {enLinea.conectados.length ? (
            <ul className="lista-conexiones">
              {enLinea.conectados.map((c) => <li key={c.id}><strong>{c.name}</strong> <span className="nota">{ROLES[c.rol]}</span></li>)}
            </ul>
          ) : <p className="nota">Nadie conectado en este momento.</p>}
          <details>
            <summary>Últimas entradas y salidas</summary>
            <ul className="lista-conexiones">
              {enLinea.movimientos.map((m, i) => (
                <li key={i}>
                  <span className={`punto-linea ${m.accion === "conexion" ? "en-linea" : "sin-linea"}`} aria-hidden="true" />
                  <strong>{m.name}</strong> <span className="nota">{ROLES[m.rol]} · {m.accion === "conexion" ? "entró" : "salió"} · {fechaLarga(m.creado_en)}</span>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </section>
      <div id="seguimiento" />
    </>
  );
}

export async function Docente({ u, estudiantes }: { u: Usuario; estudiantes: Estudiante[] }) {
  const clases = await Promise.all(estudiantes.map((e) => (e.autorizado_en ? clasesDe(pool, u, e.id) : Promise.resolve([] as Clase[]))));
  const agenda = estudiantes
    .flatMap((e, i) => proximas(clases[i]).map((c) => ({ e, c })))
    .sort((a, b) => a.c.inicia_en.getTime() - b.c.inicia_en.getTime())
    .slice(0, 4);
  const ahora = Date.now();
  const tareas = estudiantes.flatMap((e, i) => {
    const ficha = `/estudiante/${e.id}?vista=docente`;
    const lista: { e: Estudiante; texto: string; boton: string; href: string }[] = clases[i]
      .filter((c) => c.estado === "programada" && c.inicia_en.getTime() < ahora && !proximas([c]).length)
      .map((c) => ({ e, texto: `Falta registrar la clase del ${fechaLarga(c.inicia_en)}`, boton: "Registrar", href: `${ficha}#agenda` }));
    if (!puedeEmpezar(e)) return lista;
    if (tieneDiagnostico(e.grado) && e.diagnostico_estado !== "terminado") {
      lista.push({ e, texto: "No ha terminado el diagnóstico", boton: "Aplicarlo", href: `/diagnostico/${e.id}` });
    }
    if (PLANES[e.plan].conDocente && !proximas(clases[i]).length) {
      lista.push({ e, texto: "No tiene clase agendada", boton: "Agendar", href: `${ficha}#agenda` });
    }
    return lista;
  });

  return (
    <>
      <Banda titulo={`Hola, ${u.name}`} texto={`${estudiantes.length} ${estudiantes.length === 1 ? "estudiante" : "estudiantes"} a tu cargo`} />
      <section className="tarjeta">
        <h2>Tus próximas clases</h2>
        <RefrescarAgenda esperaMs={proximoCambioEntradaMs(agenda.map((a) => a.c), ahora)} marca={ahora} />
        {!agenda.length && <p className="nota">No hay clases agendadas.</p>}
        <ul className="pendientes">
          {agenda.map(({ e, c }) => (
            <li key={c.id}>
              <div>
                <strong><span className="cuando">{cuando(c.inicia_en)}</span> {e.alias} · {e.grado}°</strong>
                <span className="nota">{fechaLarga(c.inicia_en)} · {c.tema}</span>
                <a className="enlace-clase" href={`/clases/${c.id}/calendario`} download>Agregar a mi calendario</a>
              </div>
              {c.enlace && puedeEntrarAClase(c, ahora)
                ? <a className="btn naranja" href={c.enlace} target="_blank" rel="noopener noreferrer">Entrar a la clase</a>
                : <Link className="btn claro" href={`/estudiante/${e.id}?vista=docente#agenda`}>Ver</Link>}
            </li>
          ))}
        </ul>
      </section>

      <Pendientes n={tareas.length}>
        {tareas.map((t, i) => (
          <li key={i}>
            <div><strong>{t.e.alias} · {t.e.grado}°</strong><span className="nota">{t.texto}</span></div>
            <Link className="btn claro" href={t.href}>{t.boton}</Link>
          </li>
        ))}
      </Pendientes>

      <section className="bloque">
        <h2>Mis estudiantes</h2>
        {!estudiantes.length && <p className="nota">Todavía no hay estudiantes asignados.</p>}
        <Buscador>
          <div className="rejilla">
            {estudiantes.map((e) => (
              <Link key={e.id} className="tarjeta tarjeta-enlace" href={`/estudiante/${e.id}?vista=docente`} data-busca={e.alias}>
                <h3>{e.alias} · {e.grado}°</h3>
                <Insignia e={e} />
                <span className="nota">Plan {e.plan}</span>
                <strong>Abrir ficha →</strong>
              </Link>
            ))}
          </div>
        </Buscador>
      </section>
    </>
  );
}

export function Coordinacion({ u, estudiantes }: { u: Usuario; estudiantes: Estudiante[] }) {
  return (
    <>
      <Banda titulo={`Hola, ${u.name}`} texto="Vista de consulta: en qué paso va cada estudiante. Toca uno para ver su ficha." />
      <Cifras estudiantes={estudiantes} />
      <section className="bloque">
        <h2>Estudiantes</h2>
        <Buscador filtros={filtrosPaso}>
          <div className="rejilla">
            {estudiantes.map((e) => (
              <Link key={e.id} className="tarjeta tarjeta-enlace" href={`/estudiante/${e.id}`} data-busca={`${e.alias} ${e.docente ?? ""}`} data-grupo={paso(e)}>
                <h3>{e.alias} · {e.grado}°</h3>
                <Insignia e={e} />
                <span className="nota">Plan {e.plan} · {e.docente ?? "Sin docente"}</span>
                <strong>Abrir ficha →</strong>
              </Link>
            ))}
          </div>
        </Buscador>
      </section>
    </>
  );
}

async function Hijo({ u, e, hijosPlan }: { u: Usuario; e: Estudiante; hijosPlan: number }) {
  const plan = PLANES[e.plan];
  const esFamilia = e.plan === PLAN_FAMILIA;
  const [juego, clases, niveles] = await Promise.all([
    e.autorizado_en ? juegoDe(pool, u, e.id) : Promise.resolve(null),
    plan.conDocente && e.autorizado_en ? clasesDe(pool, u, e.id) : Promise.resolve([] as Clase[]),
    e.autorizado_en ? avanceDeNiveles(pool, u, e.id) : Promise.resolve(null),
  ]);
  const siguiente = proximas(clases)[0];
  const pasos = [
    { nombre: "Autorizar", hecho: !!e.autorizado_en },
    { nombre: "Pagar", hecho: !!e.pagado_en },
    ...(plan.conDocente ? [{ nombre: "Docente", hecho: !!e.docente_id }] : []),
    { nombre: "¡A aprender!", hecho: puedeEmpezar(e) },
  ];
  const actual = pasos.findIndex((p) => !p.hecho);

  return (
    <section className="bloque">
      <div className="tarjeta">
        <h2>{e.alias} · {e.grado}°</h2>
        <p className="nota">{esFamilia ? nombreExplorador(hijosPlan) : `Plan ${e.plan}`}{plan.conDocente ? ` · Docente: ${e.docente ?? "por asignar"}` : ""}</p>
        {actual >= 0 && (
          <ol className="camino" aria-label="Pasos para empezar">
            {pasos.map((p, i) => (
              <li key={p.nombre} className={p.hecho ? "hecho" : i === actual ? "ahora" : ""} aria-current={i === actual ? "step" : undefined}>
                <span aria-hidden="true">{p.hecho ? "✓" : i + 1}</span>{p.nombre}
              </li>
            ))}
          </ol>
        )}
        {siguiente && (
          <div className="proxima">
            <span className="cuando">{cuando(siguiente.inicia_en)}</span>
            <div>
              <strong>Próxima clase: {fechaLarga(siguiente.inicia_en)}</strong>
              <span className="nota">{siguiente.tema}</span>
            </div>
            {siguiente.enlace && <a className="btn naranja" href={siguiente.enlace} target="_blank" rel="noopener noreferrer">Entrar a la clase</a>}
          </div>
        )}
        {juego && (
          <>
            <div className="cifras-familia">
              <div><strong>⚡ {juego.nivel}</strong><span>nivel</span></div>
              <div><strong>🔥 {juego.racha}</strong><span>{juego.racha === 1 ? "día seguido" : "días seguidos"}</span></div>
              <div><strong>{Math.min(juego.hoy, juego.meta)}/{juego.meta}</strong><span>retos hoy</span></div>
            </div>
            {niveles && (
              <p className="nota nivel-familia">
                Camino de 1° a 11°: va en el nivel {niveles.actual}, con {niveles.dominados} de {niveles.total} temas dominados.
                {niveles.superados > 0 && ` ¡Ya superó ${niveles.superados} ${niveles.superados === 1 ? "nivel" : "niveles"}!`}
              </p>
            )}
            {juego.logros.some((l) => l.logrado) && (
              <p className="medallas-familia">
                {juego.logros.filter((l) => l.logrado).map((l) => <span key={l.id} title={l.nombre}>{l.icono} {l.nombre}</span>)}
              </p>
            )}
          </>
        )}
      </div>

      {!e.autorizado_en && (
        <form className="tarjeta destacado" action={autorizar}>
          <h2>Autorización de datos</h2>
          {e.autorizacion_vencida && <p><strong>El texto cambió: léelo y autoriza de nuevo para que pueda seguir.</strong></p>}
          <input type="hidden" name="id" value={e.id} />
          <p>{AUTORIZACION.texto}</p>
          <p><Link href="/privacidad" target="_blank">Leer la política de privacidad</Link></p>
          <label className="casilla"><input type="checkbox" name="acepto" required />Soy su acudiente y autorizo.</label>
          <label className="casilla"><input type="checkbox" name="informado" required />Le expliqué para qué es y está de acuerdo.</label>
          {e.plan === PLAN_FAMILIA && <label className="casilla"><input type="checkbox" name="acompana" required />Me comprometo a acompañar a mis hijos mientras practican.</label>}
          <label className="casilla"><input type="checkbox" name="ia" /><span><strong>Opcional.</strong> {AUTORIZACION.textoIA}</span></label>
          <button className="btn naranja">Autorizar</button>
        </form>
      )}

      <div className={`tarjeta ${e.mes_pagado ? "" : "destacado"}`}>
        <h2>{e.mes_pagado ? "✅ Mensualidad al día" : "Pago pendiente"}</h2>
        <p>{esFamilia ? nombreExplorador(hijosPlan) : `Plan ${e.plan}`}: {pesos(esFamilia ? precioExplorador(hijosPlan) : precioDe(e.plan, e.clases_mes))} COP al mes · {incluyeDe(e.plan, e.clases_mes)}</p>
        {esFamilia && <p className="nota">Es un solo pago por tus {hijosPlan} hijos, no uno por cada uno.</p>}
        {e.mes_pagado ? <p className="nota">La escuela confirmó el pago de {nombreMes(mesActual())}.</p> : (
          <>
            <p>
              Falta confirmar {nombreMes(mesActual())}.
              {e.pagado_en && " Las prácticas siguen activas hasta el día 5."}
            </p>
            <a className="btn payu" href={urlWhatsApp(`Hola, quiero pagar el plan ${e.plan} de ${e.alias}.`)} target="_blank" rel="noopener noreferrer">
              Pedir los datos de pago
            </a>
          </>
        )}
      </div>

      <AvanceFamilia u={u} estudiante={e} />

      {e.autorizado_en && (
        <form className="tarjeta" action={permitirIA}>
          <h2>Asistente Explo: {e.ia_autorizada ? "activado" : "desactivado"}</h2>
          <p className="nota">{e.ia_autorizada ? "Envía a un proveedor en China solo el ejercicio, la respuesta numérica, el grado y el tema." : AUTORIZACION.textoIA}</p>
          <input type="hidden" name="id" value={e.id} />
          <input type="hidden" name="ia" value={e.ia_autorizada ? "no" : "si"} />
          <button className="btn claro">{e.ia_autorizada ? "Desactivar" : "Autorizo y activo"}</button>
        </form>
      )}

      {e.autorizado_en && (
        <details className="tarjeta">
          <summary>Retirar la autorización</summary>
          <form action={retirarAutorizacion} className="form-clase">
            <input type="hidden" name="id" value={e.id} />
            <p>Se detienen sus prácticas y clases, y se cancelan las que estén agendadas. Para pedir una copia o que borren sus datos, escríbele a la escuela.</p>
            <label className="casilla"><input type="checkbox" name="entiendo" required />Entiendo y quiero retirarla.</label>
            <button className="btn claro">Retirar autorización</button>
          </form>
        </details>
      )}
    </section>
  );
}

export function Acudiente({ u, estudiantes }: { u: Usuario; estudiantes: Estudiante[] }) {
  const faltan = estudiantes.filter((e) => !e.autorizado_en || !e.mes_pagado).length;
  return (
    <>
      <Banda titulo={`Hola, ${u.name}`} texto={faltan ? "Hay algo pendiente: está marcado en naranja." : "Todo al día. Aquí ves cómo va el aprendizaje."} />
      {estudiantes.map((e) => <Hijo key={e.id} u={u} e={e} hijosPlan={estudiantes.filter((h) => h.plan === PLAN_FAMILIA).length} />)}
    </>
  );
}
