import Link from "next/link";
import {
  clasesDe,
  DIAS_PARA_REPONER,
  fechaLarga,
  limiteDeAviso,
  proximas,
  proximoCambioEntradaMs,
  puedeEntrarAClase,
  reglaPara,
  resumenSemanal,
  SIN_CLASE_DIAS,
  sinClaseReciente,
  tablero,
  VENTANA_ENTRADA_MIN,
  type Clase,
} from "../../lib/clases.ts";
import { pool } from "../../lib/db.ts";
import type { Estudiante, Usuario } from "../../lib/escuela.ts";
import { estrellasDe, tareasDe } from "../../lib/practica.ts";
import { usoDelMes } from "../../lib/pagos.ts";
import { PLANES, type Plan } from "../../lib/reglas.ts";
import { cancelar, guardarEnlace, programar, registrar } from "./acciones.ts";
import { FormClase, RefrescarAgenda, ResumenParaEnviar } from "./formularios.tsx";
import { enlaceWhatsApp } from "./whatsapp.ts";
import "./clases.css";

const fechaDeReposicion = (inicia: Date) =>
  new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", day: "numeric", month: "long" }).format(
    new Date(inicia.getTime() + DIAS_PARA_REPONER * 86400_000),
  );

const EnlaceCalendario = ({ id }: { id: string }) => (
  <a className="enlace-clase" href={`/clases/${id}/calendario`} download>Agregar a mi calendario</a>
);

const Enlace = ({ c, mostrarSinEnlace = true }: { c: Clase; mostrarSinEnlace?: boolean }) =>
  c.enlace && puedeEntrarAClase(c) ? (
    <a className="btn naranja" href={c.enlace} target="_blank" rel="noopener noreferrer">Entrar a la clase</a>
  ) : c.tiene_enlace ? (
    <p className="nota">El botón para entrar aparecerá {VENTANA_ENTRADA_MIN} minutos antes de la clase.</p>
  ) : mostrarSinEnlace ? (
    <p className="nota">El enlace lo comparte tu docente.</p>
  ) : null;

const CamposRegistro = ({ tema = "" }: { tema?: string }) => (
  <>
    <label className="campo"><span>Tema</span><input name="tema" defaultValue={tema} maxLength={120} required /></label>
    <label className="campo">
      <span>Duración en minutos</span>
      <input type="number" name="duracion" defaultValue={60} min={15} max={240} step={5} required />
    </label>
    <label className="campo">
      <span>Nota interna (solo la escuela la ve)</span>
      <textarea name="notaInterna" rows={3} maxLength={2000} />
    </label>
    <label className="campo">
      <span>Mensaje para la familia</span>
      <textarea name="mensajeFamilia" rows={3} maxLength={1000} />
    </label>
  </>
);

// En la ficha: la docente asignada agenda y registra; Dirección y Coordinación solo consultan.
export async function ClasesDeLaFicha({
  u,
  estudianteId,
  puedeEditar,
  puedeAgendar,
  plan,
  cupo,
}: {
  u: Usuario;
  estudianteId: string;
  puedeEditar: boolean;
  puedeAgendar: boolean;
  plan: Plan;
  cupo: number;
}) {
  const clases = await clasesDe(pool, u, estudianteId);
  const pendientes = clases.filter((c) => c.estado === "programada").reverse();
  const historial = clases.filter((c) => c.estado !== "programada");
  const resumen = puedeEditar ? await resumenSemanal(pool, u, estudianteId) : null;
  const oculto = <input type="hidden" name="estudianteId" value={estudianteId} />;
  const ahora = Date.now();

  return (
    <div className="bloque no-imprimir">
      <section id="agenda" className="tarjeta">
        <h2>Agenda</h2>
        <RefrescarAgenda esperaMs={proximoCambioEntradaMs(pendientes, ahora)} marca={ahora} />
        <p>Este mes lleva <strong>{usoDelMes(clases, plan, undefined, cupo)}</strong> del plan {plan}.</p>
        {puedeEditar && !puedeAgendar && (
          <p className="nota">Para agendar clases nuevas, falta que Dirección confirme la mensualidad o complete el registro.</p>
        )}
        {pendientes.length === 0 && <p className="nota">No hay clases agendadas.</p>}
        <ul className="simple">
          {pendientes.map((c) => (
            <li key={c.id} className="clase">
              <strong>{fechaLarga(c.inicia_en)}</strong>
              <span>{c.tema}</span>
              {puedeEditar && c.enlace && puedeEntrarAClase(c) ? (
                <a className="btn naranja" href={c.enlace} target="_blank" rel="noopener noreferrer">Entrar a la clase</a>
              ) : c.enlace ? (
                <p className="nota">
                  Enlace de Meet: <a href={c.enlace} target="_blank" rel="noopener noreferrer">{c.enlace}</a>
                </p>
              ) : null}
              <EnlaceCalendario id={c.id} />
              {puedeEditar && (
                <>
                  <details>
                    <summary>{c.enlace ? "Cambiar enlace de Meet" : "Agregar enlace de Meet"}</summary>
                    <FormClase accion={guardarEnlace} boton="Guardar enlace" claseBoton="btn claro">
                      {oculto}
                      <input type="hidden" name="claseId" value={c.id} />
                      <label className="campo">
                        <span>Enlace de Google Meet</span>
                        <input
                          key={c.enlace ?? ""}
                          type="url"
                          name="enlace"
                          defaultValue={c.enlace ?? ""}
                          placeholder="https://meet.google.com/abc-defg-hij"
                          maxLength={300}
                        />
                      </label>
                      <p className="nota">Solo enlaces de https://meet.google.com/. Déjalo vacío para quitarlo.</p>
                    </FormClase>
                  </details>
                  <details>
                    <summary>Ya se dio: registrarla</summary>
                    <FormClase accion={registrar} boton="Guardar clase">
                      {oculto}
                      <input type="hidden" name="claseId" value={c.id} />
                      <CamposRegistro tema={c.tema} />
                    </FormClase>
                  </details>
                  <details>
                    <summary>Cancelar o reprogramar</summary>
                    <FormClase accion={cancelar} boton="Cancelar clase" claseBoton="btn claro">
                      {oculto}
                      <input type="hidden" name="claseId" value={c.id} />
                      <label className="campo">
                        <span>Quién cancela</span>
                        <select name="quien" defaultValue="familia">
                          <option value="familia">La familia</option>
                          <option value="escuela">La escuela (siempre se repone)</option>
                        </select>
                      </label>
                      <p className="nota">
                        La familia avisa a tiempo si lo hace antes de: {fechaLarga(limiteDeAviso(c.inicia_en))}
                      </p>
                      <div className="dos">
                        <label className="campo"><span>Día del aviso</span><input type="date" name="avisoFecha" /></label>
                        <label className="campo"><span>Hora del aviso</span><input type="time" name="avisoHora" /></label>
                      </div>
                      <p className="nota">Si dejas el aviso vacío, cuenta la hora de ahora.</p>
                      <label className="casilla">
                        <input type="checkbox" name="salud" /> Fue por enfermedad o calamidad
                      </label>
                      <label className="campo">
                        <span>Qué pasa con la clase</span>
                        <select name="decision" defaultValue="regla">
                          <option value="regla">Aplicar la regla</option>
                          <option value="reponer">Reponerla</option>
                          <option value="contar">Contarla como dada</option>
                        </select>
                      </label>
                    </FormClase>
                  </details>
                </>
              )}
            </li>
          ))}
        </ul>
        {puedeAgendar && (
          <details>
            <summary>Agendar una clase</summary>
            <FormClase accion={programar} boton="Agendar">
              {oculto}
              <div className="dos">
                <label className="campo"><span>Fecha</span><input type="date" name="fecha" required /></label>
                <label className="campo"><span>Hora de Colombia</span><input type="time" name="hora" required /></label>
              </div>
              <label className="campo"><span>Tema</span><input name="tema" maxLength={120} required /></label>
              <label className="campo">
                <span>Enlace de Google Meet (opcional)</span>
                <input type="url" name="enlace" placeholder="https://meet.google.com/abc-defg-hij" maxLength={300} />
              </label>
            </FormClase>
          </details>
        )}
      </section>

      <section className="tarjeta">
        <h2>Clases dadas</h2>
        {puedeEditar && (
          <details>
            <summary>Registrar una clase que no estaba en la agenda</summary>
            <FormClase accion={registrar} boton="Guardar clase">
              {oculto}
              <div className="dos">
                <label className="campo"><span>Fecha</span><input type="date" name="fecha" required /></label>
                <label className="campo"><span>Hora de Colombia</span><input type="time" name="hora" required /></label>
              </div>
              <CamposRegistro />
            </FormClase>
          </details>
        )}
        {historial.length === 0 && <p className="nota">Todavía no hay clases registradas.</p>}
        <ul className="simple">
          {historial.map((c) => (
            <li key={c.id} className="clase">
              <strong>{fechaLarga(c.inicia_en)}</strong>
              <span>{c.tema}{c.estado === "cancelada" && <span className="insignia pago">Cancelada</span>}</span>
              {c.estado === "cancelada" && c.se_repone !== null && (
                <span className="nota">
                  {c.se_repone ? `Se repone antes del ${fechaDeReposicion(c.inicia_en)}.` : "Cuenta como dada."}
                </span>
              )}
              {c.nota_interna && <p className="interna">Nota interna: {c.nota_interna}</p>}
              {c.mensaje_familia && (
                <>
                  <p>Para la familia: {c.mensaje_familia}</p>
                  {puedeEditar && (
                    <a className="btn claro" href={enlaceWhatsApp(c.mensaje_familia)} target="_blank" rel="noopener noreferrer">
                      Enviar por WhatsApp
                    </a>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      </section>

      {resumen !== null && (
        <section className="tarjeta">
          <h2>Resumen de la semana</h2>
          <details>
            <summary>Preparar mensaje para la familia</summary>
            <ResumenParaEnviar inicial={resumen} />
          </details>
        </section>
      )}
    </div>
  );
}

export async function AgendaEstudiante({ u, estudianteId }: { u: Usuario; estudianteId: string }) {
  const ahora = Date.now();
  const siguientes = proximas(await clasesDe(pool, u, estudianteId, ahora), ahora).slice(0, 3);
  if (siguientes.length === 0) return null;
  return (
    <section className="tarjeta destacado">
      <h2>Tu próxima clase</h2>
      <RefrescarAgenda esperaMs={proximoCambioEntradaMs(siguientes, ahora)} marca={ahora} />
      <ul className="simple">
        {siguientes.map((c, i) => (
          <li key={c.id} className="clase">
            <strong>{fechaLarga(c.inicia_en)}</strong>
            <span>{c.tema}</span>
            {(i === 0 || (c.enlace && puedeEntrarAClase(c, ahora))) && <Enlace c={c} />}
            <EnlaceCalendario id={c.id} />
          </li>
        ))}
      </ul>
    </section>
  );
}

// Lo que ve el acudiente: estrellas, prácticas, temas, agenda y mensajes. Sin errores ni notas internas.
export async function AvanceFamilia({ u, estudiante }: { u: Usuario; estudiante: Estudiante }) {
  const ahora = Date.now();
  const lista = await clasesDe(pool, u, estudiante.id, ahora);
  // Aunque venza la mensualidad, la familia sigue viendo lo ya avanzado
  const [estrellas, tareas] = estudiante.autorizado_en
    ? await Promise.all([estrellasDe(pool, u, estudiante.id), tareasDe(pool, u, estudiante.id)])
    : [0, []];
  const siguientes = proximas(lista, ahora).slice(0, 3);
  const mensajes = lista.filter((c) => c.estado === "dada" && c.mensaje_familia).slice(0, 5);
  const temas = [...new Set(tareas.map((t) => t.nombre))].slice(0, 6);
  const terminadas = tareas.filter((t) => !t.pendiente).length;

  return (
    <>
      {/* Sin autorización vigente no se consulta el avance: mejor no mostrarlo que mostrar ceros */}
      {estudiante.autorizado_en && (
        <div className="tarjeta">
          <h2>Avance de {estudiante.alias}</h2>
          <div className="cifras-familia">
            <div><strong>{estrellas}</strong><span>{estrellas === 1 ? "estrella" : "estrellas"}</span></div>
            <div><strong>{terminadas}</strong><span>prácticas terminadas</span></div>
            <div><strong>{tareas.length - terminadas}</strong><span>prácticas pendientes</span></div>
          </div>
          {temas.length > 0 && (
            <>
              <h3>Temas que estamos reforzando</h3>
              <ul>{temas.map((t) => <li key={t}>{t}</li>)}</ul>
            </>
          )}
        </div>
      )}
      {PLANES[estudiante.plan].conDocente && (
        <div className="tarjeta">
          <h2>Próximas clases</h2>
          <RefrescarAgenda esperaMs={proximoCambioEntradaMs(siguientes, ahora)} marca={ahora} />
          <p>Este mes: <strong>{usoDelMes(lista, estudiante.plan, undefined, estudiante.clases_mes)}</strong>.</p>
          {siguientes.length === 0 && <p className="nota">Todavía no hay clases agendadas.</p>}
          <ul className="simple">
            {siguientes.map((c) => (
              <li key={c.id} className="clase">
                <strong>{fechaLarga(c.inicia_en)}</strong>
                <span>{c.tema}</span>
                <Enlace c={c} mostrarSinEnlace={false} />
                <EnlaceCalendario id={c.id} />
              </li>
            ))}
          </ul>
          <details>
            <summary>Si necesitas cambiar una clase</summary>
            <ul>{reglaPara(estudiante.plan).map((r) => <li key={r}>{r}</li>)}</ul>
          </details>
        </div>
      )}
      {mensajes.length > 0 && (
        <div className="tarjeta">
          <h2>Mensajes de la docente</h2>
          <ul className="simple">
            {mensajes.map((c) => (
              <li key={c.id} className="clase">
                <strong>{c.tema}</strong>
                <span className="nota">{fechaLarga(c.inicia_en)}</span>
                <p>{c.mensaje_familia}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

export async function TableroEscuela({ u }: { u: Usuario }) {
  const filas = await tablero(pool, u);
  const porDocente = new Map<string, typeof filas>();
  for (const f of filas) {
    const nombre = f.docente ?? "Sin docente";
    porDocente.set(nombre, [...(porDocente.get(nombre) ?? []), f]);
  }
  return (
    <section className="bloque">
      <h2>Seguimiento por docente</h2>
      {filas.length === 0 && <p className="nota">Todavía no hay estudiantes listos para clases.</p>}
      {[...porDocente].map(([docente, lista]) => (
        <div key={docente} className="tarjeta">
          <h3>{docente}</h3>
          <p className="nota">
            {lista.length} {lista.length === 1 ? "estudiante" : "estudiantes"} ·{" "}
            {lista.filter((f) => sinClaseReciente(f)).length} sin clase en {SIN_CLASE_DIAS} días ·{" "}
            {lista.reduce((n, f) => n + f.practicas_pendientes, 0)} prácticas pendientes
          </p>
          <div className="tabla">
            <table>
              <thead><tr><th>Estudiante</th><th>Última clase</th><th>Próxima</th><th>Prácticas pendientes</th></tr></thead>
              <tbody>
                {lista.map((f) => (
                  <tr key={f.id}>
                    <td><Link href={`/estudiante/${f.id}`}>{f.alias} · {f.grado}°</Link></td>
                    <td data-t="Última clase" className={sinClaseReciente(f) ? "alerta" : undefined}>
                      {f.ultima_clase ? fechaLarga(f.ultima_clase) : "Ninguna"}
                    </td>
                    <td data-t="Próxima">{f.proxima_clase ? fechaLarga(f.proxima_clase) : "Sin agendar"}</td>
                    <td data-t="Prácticas pendientes">{f.practicas_pendientes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </section>
  );
}
