import pg from "pg";

// Una sola conexión compartida, también cuando Next recarga el código en desarrollo
const global_ = globalThis as unknown as { pool?: pg.Pool };
export const pool = (global_.pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 }));
