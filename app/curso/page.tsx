import Link from "next/link";
import { redirect } from "next/navigation";
import { pool } from "../../lib/db.ts";
import { colorDe, listarEstudiantes } from "../../lib/escuela.ts";
import { cursoDe } from "../../lib/practica.ts";
import { etapaDe as etapaMetodo } from "../../lib/metodologia.ts";
import { etapaDe, puedeEmpezar, ROLES } from "../../lib/reglas.ts";
import { MenuUsuario } from "../componentes/menu-usuario.tsx";

import { usuarioActual } from "../../lib/sesion.ts";
import { Sonoro } from "../componentes/sonidos.tsx";
import { Mapa } from "../inicio/juego.tsx";

// Mi curso: todos los temas de un grado. Se puede abrir otro grado para repasar o adelantarse.
export default async function MiCurso({ searchParams }: { searchParams: Promise<{ grado?: string }> }) {
  const u = await usuarioActual();
  if (!u) redirect("/entrar");
  if (u.debeCambiarClave) redirect("/clave");
  if (!u.roles.includes("estudiante")) redirect("/sin-permiso");
  const e = (await listarEstudiantes(pool, u, "estudiante"))[0];
  if (!e || !puedeEmpezar(e) || !e.autorizado_en) redirect("/inicio");

  const { grado } = await searchParams;
  const pedido = Number(grado);
  const curso = await cursoDe(pool, u, e.id, Number.isInteger(pedido) ? pedido : undefined);
  const etapa = etapaDe(e.grado);
  const mayor = etapa === "bachillerato" || etapa === "media";
  const color = await colorDe(pool, { id: e.id });
  const metodo = etapaMetodo(curso.grado);
  const hechos = curso.temas.filter((t) => t.estado === "dominado" || t.estado === "logrado").length;

  return (
    <Sonoro etapa={etapa} color={color} className="inicio-estudiante curso">
      <header className="top">
        <img src="/img/logo.png" width={651} height={160} alt="Escuela Pequeños Exploradores" />
        <div className="quien"><MenuUsuario nombre={u.name} rol={ROLES[u.rol]} ajustes={{ color }} enlaces={[{ href: "/inicio", texto: "Inicio" }, { href: "/curso", texto: "Mi curso" }, { href: "/camino", texto: "Mi camino" }, { href: "/clave", texto: "Cambiar mi clave" }]} /></div>
      </header>
      <section className="tarjeta curso-cabecera">
        <h1>{curso.grado === curso.gradoPropio ? "Mi curso" : `Grado ${curso.grado}°`}</h1>
        <p className="nota">
          {curso.grado === curso.gradoPropio
            ? mayor ? `Grado ${curso.grado}°. ${metodo.nombre}.` : `Grado ${curso.grado}°. ¡${hechos} de ${curso.temas.length} temas listos!`
            : curso.grado < curso.gradoPropio ? "Repasando un grado anterior." : "Adelantándote a un grado que viene."}
        </p>
        <progress className="meta" value={hechos} max={Math.max(curso.temas.length, 1)} aria-label="Temas dominados del curso" />
        <nav className="selector-curso" aria-label="Escoger grado">
          {Array.from({ length: 11 }, (_, i) => i + 1).map((g) => curso.abiertos && !curso.abiertos.includes(g) ? (
            <span key={g} className="chip-curso cerrado" aria-label={`Grado ${g}: se abre al superar los niveles anteriores`}>🔒 {g}°</span>
          ) : (
            <Link key={g} href={g === curso.gradoPropio ? "/curso" : `/curso?grado=${g}`} className={`chip-curso${g === curso.grado ? " activo" : ""}${g === curso.gradoPropio ? " propio" : ""}`} aria-current={g === curso.grado ? "page" : undefined}>
              {g}°{g === curso.gradoPropio ? " · mi curso" : ""}
            </Link>
          ))}
        </nav>
        {curso.abiertos && <p className="nota">Los grados con candado se abren al dominar los temas de los anteriores. Mira tu avance en <Link href="/camino">Mi camino</Link>.</p>}
      </section>
      <Mapa temas={curso.temas} etapa={etapa} />
    </Sonoro>
  );
}
