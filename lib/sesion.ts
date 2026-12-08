import { headers } from "next/headers";
import { auth } from "./auth.ts";
import type { Usuario } from "./escuela.ts";
import { esRol, rolesDe } from "./reglas.ts";

// Quién está usando la aplicación, según la cookie de sesión. El rol sale de la base de datos.
export async function usuarioActual(): Promise<Usuario | null> {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return null;
  const rol = (s.user as { rol?: unknown }).rol;
  const debeCambiarClave = Boolean((s.user as { debe_cambiar_clave?: unknown }).debe_cambiar_clave);
  const tambienDocente = Boolean((s.user as { tambien_docente?: unknown }).tambien_docente);
  return esRol(rol) ? { id: s.user.id, rol, roles: rolesDe(rol, tambienDocente), name: s.user.name, debeCambiarClave } : null;
}
