import { headers } from "next/headers";
import { auth } from "./auth.ts";
import type { Usuario } from "./escuela.ts";
import { esRol } from "./reglas.ts";

// Quién está usando la aplicación, según la cookie de sesión. El rol sale de la base de datos.
export async function usuarioActual(): Promise<Usuario | null> {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return null;
  const rol = (s.user as { rol?: unknown }).rol;
  const debeCambiarClave = Boolean((s.user as { debe_cambiar_clave?: unknown }).debe_cambiar_clave);
  return esRol(rol) ? { id: s.user.id, rol, name: s.user.name, debeCambiarClave } : null;
}
