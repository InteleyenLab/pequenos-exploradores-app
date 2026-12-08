import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { pool } from "../../lib/db.ts";
import { listarCuentas, listarEstudiantes, listarPorRol, type Estudiante, type Usuario } from "../../lib/escuela.ts";
import { clasesDe } from "../../lib/clases.ts";
import { tieneDiagnostico } from "../../lib/motor.ts";
import { historialDePagos, mesActual, mesVecino, nombreMes, usoDelMes } from "../../lib/pagos.ts";
import { estrellasDe, rachaDe, tareasDe } from "../../lib/practica.ts";
import { AUTORIZACION, PASOS, PLANES, ROLES, esRol, paso, esBachillerato, puedeEmpezar, type Paso, type Rol } from "../../lib/reglas.ts";
import { usuarioActual } from "../../lib/sesion.ts";
import { urlWhatsApp } from "../../lib/whatsapp.ts";
import { AgendaEstudiante, AvanceFamilia, TableroEscuela } from "../clases/vistas.tsx";
import { asignarDocente, autorizar, borrarDatos, cambiarPlan, marcarPago, retirarAutorizacion } from "../acciones.ts";
import { FormClase } from "../clases/formularios.tsx";
import { ClavePerdida, Inscripcion, NuevoDocente, RolDoble, Salir, Selector } from "./formularios.tsx";

const Insignia = ({ e }: { e: Estudiante }) => <span className={`insignia ${paso(e)}`}>{PASOS[paso(e)]}</span>;
const Banda = ({ titulo, texto, children }: { titulo: string; texto: string; children?: ReactNode }) => (
  <section className="banda"><h1>{titulo}</h1><p>{texto}</p>{children}</section>
);

async function Direccion({ u, estudiantes }: { u: Usuario; estudiantes: Estudiante[] }) {
  const [docentes, acudientes, cuentas, pagos] = await Promise.all([
    listarPorRol(pool, u, "docente"),
    listarPorRol(pool, u, "acudiente"),
    listarCuentas(pool, u),
    historialDePagos(pool, u),
  ]);
  const usos = await Promise.all(estudiantes.map(async (e) => usoDelMes(await clasesDe(pool, u, e.id), e.plan)));
  const mes = mesActual();
  const siguiente = mesVecino(mes, 1);
  const planes = Object.keys(PLANES);
  const esTambienDocente = u.roles.includes("docente");
  return (
    <>
      <Banda titulo="Dirección" texto="El camino de cada estudiante hasta empezar sus clases." />
      <RolDoble activo={esTambienDocente} />
      <div className="cifras">
        {(Object.keys(PASOS) as Paso[]).map((p) => (
          <div key={p} className={`cifra ${p}`}><strong>{estudiantes.filter((e) => paso(e) === p).length}</strong><span>{PASOS[p]}</span></div>
        ))}
      </div>
      <p>
        <strong>Mensualidad de {nombreMes(mes)}:</strong> {estudiantes.filter((e) => e.mes_pagado).length} al día ·{" "}
        {estudiantes.filter((e) => !e.mes_pagado && e.pagado_en).length} en plazo hasta el 5 ·{" "}
        {estudiantes.filter((e) => !e.pagado_en).length} sin pagar
      </p>
      {estudiantes.map((e, i) => (
        <article key={e.id} className="tarjeta fila-adm">
          <div>
            <h3>{e.alias} · {e.grado}°</h3>
            <Insignia e={e} />
            <p className="nota">{e.acudiente}</p>
            <p className="nota">
              {e.mes_pagado ? "Mes pagado" : e.pagado_en ? "Falta este mes (plazo hasta el 5)" : "Sin pagar este mes"} · {usos[i]}
            </p>
            <details>
              <summary>Pagos</summary>
              <ul className="simple">
                {pagos.filter((p) => p.estudiante_id === e.id).map((p) => (
                  <li key={p.mes}>{nombreMes(p.mes)}</li>
                ))}
              </ul>
              {[mesVecino(mes, -1), siguiente].map((m) => {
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
            {e.autorizacion_retirada_en && <p className="nota">La familia retiró la autorización.</p>}
          </div>
          <form action={cambiarPlan}>
            <input type="hidden" name="id" value={e.id} />
            <Selector name="plan" etiqueta="Plan" valor={e.plan} opciones={planes.map((p) => [p, p])} />
          </form>
          <form action={asignarDocente}>
            <input type="hidden" name="id" value={e.id} />
            <Selector name="docente" etiqueta="Docente" valor={e.docente_id ?? ""} opciones={[["", "Sin asignar"], ...docentes.map((d) => [d.id, d.name] as [string, string])]} />
          </form>
          <form action={marcarPago}>
            <input type="hidden" name="id" value={e.id} />
            <input type="hidden" name="mes" value={mes} />
            <input type="hidden" name="pagado" value={e.mes_pagado ? "no" : "si"} />
            <button className={e.mes_pagado ? "btn claro" : "btn"}>
              {e.mes_pagado ? "Quitar pago" : "Confirmar pago"} de {nombreMes(mes).split(" ")[0]}
            </button>
          </form>
          <Link className="btn claro" href={`/estudiante/${e.id}`}>Ver ficha</Link>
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
        </article>
      ))}
      <div className="tres">
        <Inscripcion planes={planes} acudientes={acudientes.map((a) => [a.id, a.name])} />
        <NuevoDocente docentes={docentes.map((d) => `${d.name} (${d.username})`)} />
        <ClavePerdida cuentas={cuentas.map((c) => [c.id, `${c.name} (${c.username})`])} />
      </div>
    </>
  );
}

function Lista({ titulo, texto, estudiantes, vista }: { titulo: string; texto: string; estudiantes: Estudiante[]; vista: Rol }) {
  const puedeDiagnosticar = vista === "docente" || vista === "estudiante";
  const conFicha = vista === "docente" || vista === "coordinacion";
  return (
    <>
      <Banda titulo={titulo} texto={texto} />
      {estudiantes.length === 0 && <p className="nota">Todavía no hay estudiantes asignados.</p>}
      <div className="rejilla">
        {estudiantes.map((e) => (
          <article key={e.id} className="tarjeta">
            <h3>{e.alias} · {e.grado}°</h3>
            <p className="nota">Plan {e.plan} · {e.docente ?? "Sin docente"}</p>
            <Insignia e={e} />
            <div className="acciones-fila">
              {conFicha && (
                <Link className="btn claro" href={`/estudiante/${e.id}${vista === "docente" ? "?vista=docente" : ""}`}>
                  Ver ficha
                </Link>
              )}
              {puedeDiagnosticar && puedeEmpezar(e) && tieneDiagnostico(e.grado) && e.diagnostico_estado !== "terminado" && (
                <Link className="btn naranja" href={`/diagnostico/${e.id}`}>
                  {e.diagnostico_estado === "en_curso"
                    ? "Continuar diagnóstico"
                    : vista === "docente"
                      ? "Aplicar diagnóstico"
                      : "Empezar diagnóstico"}
                </Link>
              )}
            </div>
            {puedeDiagnosticar && e.diagnostico_estado === "terminado" && (
              <p className="nota">Diagnóstico terminado.</p>
            )}
          </article>
        ))}
      </div>
    </>
  );
}

function Acudiente({ u, estudiantes }: { u: Usuario; estudiantes: Estudiante[] }) {
  return (
    <>
      <Banda titulo="Mi familia" texto="El avance, las clases y el plan." />
      {estudiantes.map((e) => {
        const plan = PLANES[e.plan];
        return (
          <section key={e.id} className="bloque">
            <div className="tarjeta"><h2>{e.alias} · {e.grado}°</h2><Insignia e={e} /><p>Docente: {e.docente ?? "por asignar"}</p></div>
            {!e.autorizado_en && (
              <form className="tarjeta destacado" action={autorizar}>
                <h2>Autorización de datos</h2>
                {e.autorizacion_vencida && <p><strong>El texto cambió: léelo y autoriza de nuevo para que pueda seguir.</strong></p>}
                <input type="hidden" name="id" value={e.id} />
                <p>{AUTORIZACION.texto}</p>
                <p><Link href="/privacidad" target="_blank">Leer la política de privacidad</Link></p>
                <p className="nota">Texto de ejemplo: debe revisarlo un abogado antes de usarlo.</p>
                <label className="casilla"><input type="checkbox" name="acepto" required />Soy su acudiente y autorizo.</label>
                <label className="casilla"><input type="checkbox" name="informado" required />Le expliqué para qué es y está de acuerdo.</label>
                <button className="btn naranja">Autorizar</button>
              </form>
            )}
            <AvanceFamilia u={u} estudiante={e} />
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
            <div className="tarjeta">
              <h2>Plan {e.plan}</h2>
              <p>{plan.precio} COP al mes · {plan.incluye}</p>
              {e.mes_pagado ? <p>Pago de {nombreMes(mesActual())} confirmado por la escuela.</p> : (
                <>
                  <p>
                    Pago de {nombreMes(mesActual())} pendiente de confirmar.
                    {e.pagado_en && " Las prácticas siguen activas hasta el día 5."}
                  </p>
                  <a className="btn payu" href={plan.pago ?? urlWhatsApp(`Hola, quiero pagar el plan ${e.plan} de ${e.alias}.`)} target="_blank" rel="noopener noreferrer">
                    {plan.pago ? "Paga con PayU" : "Pedir los datos de pago"}
                  </a>
                </>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}

async function InicioEstudiante({ u, estudiantes }: { u: Usuario; estudiantes: Estudiante[] }) {
  const e = estudiantes[0];
  if (!e) {
    return (
      <>
        <Banda titulo={`¡Hola, ${u.name}!`} texto="Cada intento cuenta." />
        <p className="nota">Todavía no tienes un perfil de estudiante.</p>
      </>
    );
  }
  const listo = puedeEmpezar(e);
  // Las estrellas ganadas se ven aunque venza la mensualidad
  const [estrellas, racha, tareas] = e.autorizado_en
    ? await Promise.all([estrellasDe(pool, u, e.id), rachaDe(pool, u, e.id), tareasDe(pool, u, e.id)])
    : [0, 0, []];
  const mayor = esBachillerato(e.grado);
  // Primero lo que quedó a medias
  const pendientes = tareas.filter((t) => t.pendiente).sort((a, b) => b.resueltos - a.resueltos);
  const terminadas = tareas.filter((t) => !t.pendiente);
  const faltaDiagnostico = listo && tieneDiagnostico(e.grado) && e.diagnostico_estado !== "terminado";

  // Una sola cosa clara para hacer ahora
  const ahora = !listo
    ? null
    : faltaDiagnostico
      ? {
          titulo: "Diagnóstico de entrada",
          texto: e.diagnostico_estado === "en_curso" ? "Quedó a medias. Sigue desde donde ibas." : "Preguntas cortas para saber por qué tema empezar. No es una nota.",
          href: `/diagnostico/${e.id}`,
          boton: e.diagnostico_estado === "en_curso" ? "Continuar diagnóstico" : "Empezar diagnóstico",
        }
      : pendientes[0]
        ? {
            titulo: pendientes[0].nombre,
            texto: pendientes[0].resueltos > 0 ? `Llevas ${pendientes[0].resueltos} de ${pendientes[0].total}.` : `${pendientes[0].total} ejercicios.`,
            href: `/practica/${pendientes[0].id}`,
            boton: pendientes[0].resueltos > 0 ? "Seguir donde iba" : "Empezar",
          }
        : null;
  const otras = faltaDiagnostico ? pendientes : pendientes.slice(1);

  return (
    <div className="inicio-estudiante" data-nivel={mayor ? "bachillerato" : "primaria"}>
      <section className="banda saludo">
        <h1>{mayor ? `Hola, ${u.name}` : `¡Hola, ${u.name}!`}</h1>
        <p>{mayor ? "Un poco cada día rinde más que mucho de una vez." : "Cada intento cuenta. Equivocarse no quita estrellas."}</p>
        <div className="marcadores">
          <div><strong>★ {estrellas}</strong><span>{mayor ? "puntos" : estrellas === 1 ? "estrella" : "estrellas"}</span></div>
          <div><strong>☀ {racha}</strong><span>{racha === 1 ? "día seguido" : "días seguidos"}</span></div>
          <div><strong>✓ {terminadas.length}</strong><span>{terminadas.length === 1 ? "práctica lista" : "prácticas listas"}</span></div>
        </div>
      </section>

      {ahora && (
        <section className="tarjeta ahora">
          <p className="ahora-etiqueta">{mayor ? "Sigue por aquí" : "¡Te toca!"}</p>
          <h2>{ahora.titulo}</h2>
          <p>{ahora.texto}</p>
          <Link className="btn naranja ahora-boton" href={ahora.href}>{ahora.boton}</Link>
        </section>
      )}
      {listo && !ahora && (
        <section className="tarjeta ahora">
          <h2>{mayor ? "Estás al día" : "¡Terminaste todo!"}</h2>
          <p className="nota">Cuando haya una práctica nueva aparecerá aquí.</p>
        </section>
      )}
      {!listo && (
        <section className="tarjeta">
          <h2>Tu perfil</h2>
          <Insignia e={e} />
          <p className="nota">Cuando tu familia y la escuela completen el registro, aquí verás tu diagnóstico y tus prácticas.</p>
        </section>
      )}
      {e.autorizado_en && e.docente_id && <AgendaEstudiante u={u} estudianteId={e.id} />}

      {listo && otras.length > 0 && (
        <section className="bloque">
          <h2>Después</h2>
          <div className="rejilla">
            {otras.map((t) => (
              <article key={t.id} className="tarjeta">
                <h3>{t.nombre}</h3>
                <p className="nota">{t.resueltos} de {t.total} resueltos</p>
                <Link className="btn claro" href={`/practica/${t.id}`}>{t.resueltos > 0 ? "Seguir" : "Practicar"}</Link>
              </article>
            ))}
          </div>
        </section>
      )}
      {terminadas.length > 0 && (
        <section className="tarjeta">
          <h2>{mayor ? "Temas trabajados" : "Lo que ya lograste"}</h2>
          <ul className="simple">
            {terminadas.map((t) => (
              <li key={t.id} className="tema">
                <strong>{t.nombre}</strong>
                <span className="nota">{t.aciertos} de {t.total}</span>
                <progress value={t.aciertos} max={t.total} aria-label={`Aciertos en ${t.nombre}`} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default async function Inicio({ searchParams }: { searchParams: Promise<{ vista?: string }> }) {
  const u = await usuarioActual();
  if (!u) redirect("/entrar");
  if (u.debeCambiarClave) redirect("/clave");
  const { vista } = await searchParams;
  if (vista && (!esRol(vista) || !u.roles.includes(vista))) redirect("/sin-permiso");
  const vistaActiva = vista && esRol(vista) ? vista : u.rol;
  const estudiantes = await listarEstudiantes(pool, u, vistaActiva);
  return (
    <>
      <header className="top">
        <img src="/img/logo.png" width={651} height={160} alt="Escuela Pequeños Exploradores" />
        <div className="quien">
          {u.roles.length > 1 && (
            <nav className="vistas" aria-label="Cambiar vista">
              {u.roles.map((r) => (
                <Link key={r} href={`/inicio?vista=${r}`} className={vistaActiva === r ? "btn" : "btn claro"} aria-current={vistaActiva === r ? "page" : undefined}>
                  {ROLES[r]}
                </Link>
              ))}
            </nav>
          )}
          <span>{ROLES[vistaActiva] === u.name ? u.name : `${ROLES[vistaActiva]}: ${u.name}`}</span>
          <Salir />
        </div>
      </header>
      <main className="contenido">
        {vistaActiva === "direccion" && <Direccion u={u} estudiantes={estudiantes} />}
        {vistaActiva === "coordinacion" && <Lista titulo="Coordinación" texto="Vista de consulta: en qué paso va cada estudiante." estudiantes={estudiantes} vista={vistaActiva} />}
        {(vistaActiva === "coordinacion" || vistaActiva === "direccion") && <TableroEscuela u={u} />}
        {vistaActiva === "docente" && <Lista titulo="Mis estudiantes" texto="Puedes aplicar el diagnóstico a tus estudiantes cuando estén listos." estudiantes={estudiantes} vista={vistaActiva} />}
        {vistaActiva === "estudiante" && <InicioEstudiante u={u} estudiantes={estudiantes} />}
        {vistaActiva === "acudiente" && <Acudiente u={u} estudiantes={estudiantes} />}
      </main>
    </>
  );
}
