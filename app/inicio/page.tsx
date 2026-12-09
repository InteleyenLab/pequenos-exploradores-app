import Link from "next/link";
import { redirect } from "next/navigation";
import { pool } from "../../lib/db.ts";
import { colorDe, listarEstudiantes, type Estudiante, type Usuario } from "../../lib/escuela.ts";
import { tieneDiagnostico } from "../../lib/motor.ts";
import { juegoDe, tareasDe } from "../../lib/practica.ts";
import { MenuUsuario } from "../componentes/menu-usuario.tsx";
import { ROLES, esExplorador, esRol, etapaDe, puedeEmpezar } from "../../lib/reglas.ts";
import { usuarioActual } from "../../lib/sesion.ts";
import { AgendaEstudiante, TableroEscuela } from "../clases/vistas.tsx";
import { Sonoro } from "../componentes/sonidos.tsx";
import { Logros, Mapa, Marcador } from "./juego.tsx";
import { Acudiente, Banda, Coordinacion, Direccion, Docente, Insignia } from "./roles.tsx";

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
  // Lo ganado se ve aunque venza la mensualidad
  const [juego, tareas] = e.autorizado_en
    ? await Promise.all([juegoDe(pool, u, e.id), tareasDe(pool, u, e.id)])
    : [null, []];
  const etapa = etapaDe(e.grado);
  const color = await colorDe(pool, { id: e.id });
  const mayor = etapa === "bachillerato" || etapa === "media";
  // Primero lo que quedó a medias
  const pendientes = tareas.filter((t) => t.pendiente).sort((a, b) => b.resueltos - a.resueltos);
  // En el plan Explorador, quien no ha empezado elige: diagnóstico de refuerzo o nivel por nivel
  const eligeInicio = listo && esExplorador(e.plan) && tieneDiagnostico(e.grado) && e.diagnostico_estado === "ninguno" && !!juego && juego.estrellas === 0;
  const faltaDiagnostico = listo && tieneDiagnostico(e.grado) && e.diagnostico_estado !== "terminado" && !(esExplorador(e.plan) && juego !== null && juego.estrellas > 0);

  // Una sola cosa clara para hacer ahora
  const ahora = !listo || eligeInicio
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
    <Sonoro etapa={etapa} color={color} className="inicio-estudiante">
      {juego ? <Marcador juego={juego} etapa={etapa} nombre={u.name} color={color} /> : <Banda titulo={`¡Hola, ${u.name}!`} texto="Cada intento cuenta." />}

      {ahora && (
        <section className="tarjeta ahora">
          <p className="ahora-etiqueta">{mayor ? "Sigue por aquí" : "¡Te toca!"}</p>
          <h2>{ahora.titulo}</h2>
          <p>{ahora.texto}</p>
          <Link className="btn naranja ahora-boton" href={ahora.href}>{ahora.boton}</Link>
        </section>
      )}
      {eligeInicio && (
        <section className="tarjeta ahora">
          <p className="ahora-etiqueta">{mayor ? "Para empezar" : "¡Vamos a empezar!"}</p>
          <h2>¿Cómo quieres empezar?</h2>
          <p>{mayor ? "Con el diagnóstico verás qué reforzar primero. O empieza desde el primer nivel y ve abriendo los siguientes." : "Puedes hacer unas preguntas para saber por dónde empezar, o jugar desde el primer nivel."}</p>
          <div className="camino-opciones">
            <Link className="btn naranja" href={`/diagnostico/${e.id}`}>Hacer el diagnóstico</Link>
            <Link className="btn claro" href="/camino">Empezar desde cero</Link>
          </div>
        </section>
      )}
      {listo && !ahora && !eligeInicio && (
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
      {listo && juego && (
        <section className="tarjeta mi-curso-acceso">
          <h2>{mayor ? "Mi curso" : "Mi curso: grado " + e.grado + "°"}</h2>
          <p className="nota">{mayor ? "Todos los temas de tu grado, de lo básico a lo difícil. También puedes repasar otro grado." : "Aquí están todos los temas de tu grado. ¡Escoge uno y juega!"}</p>
          <div className="camino-opciones"><Link className="btn naranja" href="/curso">Ver mi curso</Link><Link className="btn claro" href="/camino">Mi camino de cero</Link></div>
        </section>
      )}
      {listo && juego && !faltaDiagnostico && <Mapa temas={juego.temas} etapa={etapa} />}
      {juego && <Logros logros={juego.logros} etapa={etapa} />}
    </Sonoro>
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
          <MenuUsuario nombre={u.name} rol={ROLES[vistaActiva]} ajustes={u.rol === "estudiante" ? { color: await colorDe(pool, { cuenta: u.id }) } : undefined} enlaces={vistaActiva === "estudiante" ? [{ href: "/inicio", texto: "Inicio" }, { href: "/curso", texto: "Mi curso" }, { href: "/camino", texto: "Mi camino" }, { href: "/clave", texto: "Cambiar mi clave" }] : [{ href: "/inicio", texto: "Inicio" }, { href: "/clave", texto: "Cambiar mi clave" }]} />
        </div>
      </header>
      <main className="contenido">
        {vistaActiva === "direccion" && <Direccion u={u} estudiantes={estudiantes} />}
        {vistaActiva === "coordinacion" && <Coordinacion u={u} estudiantes={estudiantes} />}
        {(vistaActiva === "coordinacion" || vistaActiva === "direccion") && <TableroEscuela u={u} />}
        {vistaActiva === "docente" && <Docente u={u} estudiantes={estudiantes} />}
        {vistaActiva === "estudiante" && <InicioEstudiante u={u} estudiantes={estudiantes} />}
        {vistaActiva === "acudiente" && <Acudiente u={u} estudiantes={estudiantes} />}
      </main>
    </>
  );
}
