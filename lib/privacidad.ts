import type { Db } from "./escuela.ts";

// Registra acciones relevantes sin guardar secretos ni claves.
export async function anotar(db: Db, usuarioId: string, accion: string, objeto: string) {
  await db.query(
    `insert into auditoria (usuario_id, accion, objeto) values ($1, $2, $3)`,
    [usuarioId, accion, objeto],
  );
}
