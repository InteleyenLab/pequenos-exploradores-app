import { redirect } from "next/navigation";
import { usuarioActual } from "../../lib/sesion.ts";
import { FormularioClave } from "./formulario.tsx";

export default async function Clave() {
  const u = await usuarioActual();
  if (!u) redirect("/entrar");
  if (!u.debeCambiarClave) redirect("/inicio");
  return (
    <main className="entrada">
      <FormularioClave nombre={u.name} />
    </main>
  );
}
