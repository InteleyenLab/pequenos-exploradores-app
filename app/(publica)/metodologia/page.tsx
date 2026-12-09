import Link from "next/link";
import { ETAPAS, MAXIMO_POR_ETAPA } from "../../../lib/metodologia.ts";
import { GRADO_DE } from "../../../lib/motor.ts";
import { UMBRAL_NIVEL } from "../../../lib/grafo.ts";
import { SITIO } from "../../../lib/sitio.ts";
import { Marco } from "../marco.tsx";
import { MapaTemas } from "./mapa-temas.tsx";
import { MATERIAS, RUTAS } from "./secciones.ts";
import "./metodologia.css";

export const metadata = {
  title: "Metodología | Pequeños Exploradores",
  description: "Cómo aprende cada estudiante de 1° a 11°: diagnóstico, mapa de temas, práctica interactiva con pistas, cuatro etapas y acompañamiento docente.",
  alternates: { canonical: "/metodologia" },
  robots: { index: !!SITIO, follow: !!SITIO },
};

const TOTAL_TEMAS = Object.keys(GRADO_DE).length;

const PRINCIPIOS = [
  ["Diagnosticar antes de enseñar", "Cada estudiante empieza con unas preguntas, sin nota, que muestran qué domina y qué conviene reforzar. Si no sabe una respuesta, puede decirlo: eso también es información."],
  ["Aprender sobre lo que ya se sabe", "Los temas forman un mapa en el que cada uno se apoya en otros. Si algo no se entiende, se baja hasta el escalón que falta y desde ahí se arma el camino."],
  ["Practicar con retroalimentación inmediata", "Cada ejercicio responde en el momento. Equivocarse no resta: el error es el punto de partida de la explicación."],
  ["Acompañar con docente y familia", "En los planes con clases, la docente ve dónde se traba el estudiante y prepara la sesión. La familia ve el avance, sin comparaciones entre estudiantes."],
];

const CICLO = [
  ["Diagnóstico", "Unas preguntas muestran qué domina y por dónde conviene empezar."],
  ["Calentamiento", "Antes de los ejercicios, descubre la idea con un ejemplo y la une jugando a parejas."],
  ["Práctica interactiva", "Responde tocando opciones, con un teclado propio o sobre la recta numérica."],
  ["Escalera ante el error", "Al primer error recibe una pista; al segundo, la solución explicada, y luego un refuerzo."],
  ["Constancia sin presión", "Estrellas, niveles y rachas, con un día de descanso a la semana."],
  ["Seguimiento", "La docente y la familia ven el avance y los temas que aún cuestan."],
];

export default function Metodologia() {
  return (
    <Marco activa="/metodologia" tema="gris">
      <div className="met">
        <section className="met-portada">
          <div className="wrap">
            <span className="met-ojo">Metodología</span>
            <h1>Cómo enseñamos</h1>
            <span className="met-regla" />
            <p className="met-lead">
              Esta plataforma nació de una pregunta: ¿por qué un estudiante con capacidad se queda atrás? La respuesta casi siempre es un tema
              que no quedó claro meses atrás. Nuestra metodología existe para encontrar ese tema y resolverlo, paso a paso.
            </p>
            <ul className="met-cifras">
              <li><strong>{TOTAL_TEMAS}</strong><span>temas de matemáticas</span></li>
              <li><strong>11</strong><span>grados, de 1° a 11°</span></li>
              <li><strong>4</strong><span>etapas con su propia voz</span></li>
              <li><strong>5</strong><span>pensamientos de los estándares</span></li>
            </ul>
          </div>
        </section>

        <section className="met-sec">
          <div className="wrap">
            <div className="met-cab">
              <h2>Cuatro principios que guían todo</h2>
              <p>No es una colección de ejercicios. Es un método con orden: primero se entiende dónde está el estudiante, luego se construye desde ahí.</p>
            </div>
            <ul className="met-principios">
              {PRINCIPIOS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
            </ul>
          </div>
        </section>

        <section className="met-sec gris">
          <div className="wrap">
            <div className="met-cab">
              <h2>Cómo es cada práctica</h2>
              <p>Seis momentos, siempre en el mismo orden, para que el estudiante sepa qué sigue y se concentre en aprender.</p>
            </div>
            <ol className="met-ciclo">
              {CICLO.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
            </ol>
          </div>
        </section>

        <section className="met-sec">
          <div className="wrap">
            <div className="met-cab">
              <h2>Cuatro etapas, cuatro maneras de enseñar</h2>
              <p>No se enseña igual a un niño de 1° que a una joven de 11°. Cada etapa cambia la voz, los ejemplos y el largo de la práctica. Entra en una para ver su ruta de estudio.</p>
            </div>
            <div className="met-etapas">
              {Object.values(ETAPAS).map((e, i) => (
                <Link key={e.id} className="met-etapa" href={`/metodologia/ruta/${RUTAS[i].slug}`}>
                  <span className="met-grados">Grados {e.grados[0]}° a {e.grados[1]}°</span>
                  <h3>{e.nombre}</h3>
                  <p>{e.enfoque}</p>
                  <div className="met-datos">
                    <span>Práctica de {e.retosPorPractica} retos</span>
                    <span>Diagnóstico de hasta {MAXIMO_POR_ETAPA[e.id]} preguntas</span>
                  </div>
                  <span className="met-ver">Ver la ruta →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="met-sec gris">
          <div className="wrap">
            <div className="met-cab">
              <h2>Reglas claras para avanzar</h2>
              <p>El progreso no es una impresión: se mide con criterios fijos que cualquier familia puede conocer.</p>
            </div>
            <div className="met-reglas">
              <div className="met-regla-caja"><b>8 de 10</b><h3>Un tema se da por sabido</h3><p>Con 8 de cada 10 aciertos en la práctica, el tema queda como dominado.</p></div>
              <div className="met-regla-caja"><b>{Math.round(UMBRAL_NIVEL * 100)} %</b><h3>Un nivel se supera</h3><p>Al dominar 3 de cada 4 temas del nivel, se abre el siguiente. También se abre si ya domina temas de niveles superiores.</p></div>
              <div className="met-regla-caja"><b>1 día</b><h3>De descanso a la semana</h3><p>Las rachas no castigan. Un día de descanso semanal no las rompe.</p></div>
            </div>
          </div>
        </section>

        <section className="met-sec">
          <div className="wrap">
            <div className="met-cab">
              <h2>El mapa que conecta las matemáticas</h2>
              <p>Los {TOTAL_TEMAS} temas están organizados en los cinco pensamientos de los estándares de Colombia y distribuidos por grado. Cada cuadro naranja indica cuántos temas hay en ese cruce. Tócalo para abrir el mapa completo.</p>
            </div>
            <MapaTemas />
          </div>
        </section>

        <section className="met-sec gris">
          <div className="wrap">
            <div className="met-cab">
              <h2>Qué se enseña: las materias</h2>
              <p>Cada materia tiene su definición y su pensum, organizado por áreas y temas.</p>
            </div>
            <div className="met-etapas">
              {MATERIAS.map((m) => (
                <Link key={m.slug} className="met-etapa" href={`/metodologia/materias/${m.slug}`}>
                  <span className="met-grados">Materia</span>
                  <h3>{m.nombre}</h3>
                  <span className="met-ver">Ver pensum →</span>
                </Link>
              ))}
            </div>
            <p style={{ textAlign: "center", marginTop: 32 }}><Link className="btn btn-orange" href="/planes">Ver planes</Link></p>
          </div>
        </section>
      </div>
    </Marco>
  );
}
