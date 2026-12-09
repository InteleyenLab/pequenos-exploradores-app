import Link from "next/link";
import { redirect } from "next/navigation";
import { pool } from "../../lib/db.ts";
import { colorDe, listarEstudiantes } from "../../lib/escuela.ts";
import { caminoDe } from "../../lib/practica.ts";
import { etapaDe, puedeEmpezar, ROLES } from "../../lib/reglas.ts";
import { MenuUsuario } from "../componentes/menu-usuario.tsx";

import { usuarioActual } from "../../lib/sesion.ts";
import { Sonoro } from "../componentes/sonidos.tsx";
import { CaminoVista } from "./camino.tsx";

export default async function MiCamino() {
  const u = await usuarioActual();
  if (!u) redirect("/entrar");
  if (u.debeCambiarClave) redirect("/clave");
  if (!u.roles.includes("estudiante")) redirect("/sin-permiso");
  const e = (await listarEstudiantes(pool, u, "estudiante"))[0];
  if (!e || !puedeEmpezar(e) || !e.autorizado_en) redirect("/inicio");
  const camino = await caminoDe(pool, u, e.id);
  const etapa = etapaDe(e.grado);
  const color = await colorDe(pool, { id: e.id });
  return (
    <Sonoro etapa={etapa} color={color} className="inicio-estudiante pagina-camino">
      <header className="top">
        <img src="/img/logo.png" width={651} height={160} alt="Escuela Pequeños Exploradores" />
        <div className="quien">
          <MenuUsuario nombre={u.name} rol={ROLES[u.rol]} ajustes={{ color }} enlaces={[{ href: "/inicio", texto: "Inicio" }, { href: "/curso", texto: "Mi curso" }, { href: "/camino", texto: "Mi camino" }, { href: "/clave", texto: "Cambiar mi clave" }]} />
        </div>
      </header>
      <CaminoVista camino={camino} etapa={etapa} estudianteId={e.id} />
    </Sonoro>
  );
}
