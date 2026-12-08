import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { admin, username } from "better-auth/plugins";
import { pool } from "./db.ts";

export const auth = betterAuth({
  database: pool,
  // Nadie se registra solo: las cuentas las crea Dirección
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 8 },
  user: {
    additionalFields: {
      rol: { type: "string", required: true, input: false, defaultValue: "estudiante" },
      debe_cambiar_clave: { type: "boolean", required: true, input: false, defaultValue: false },
      tambien_docente: { type: "boolean", required: true, input: false, defaultValue: false },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/update-user") {
        throw new APIError("FORBIDDEN", { message: "No se permite cambiar los datos de la cuenta." });
      }
    }),
  },
  // admin() se usa solo para crear cuentas desde el servidor; ningún usuario tiene su rol "admin"
  plugins: [username({ immutableUsername: true }), admin()],
  // Hostinger escribe aquí la dirección real del visitante y reemplaza lo que este mande.
  // x-forwarded-for no sirve: llega con varias direcciones y el visitante puede agregar las suyas.
  advanced: { ipAddress: { ipAddressHeaders: ["x-real-ip"] } },
  rateLimit: {
    enabled: true,
    storage: "database",
    // Entrar: hasta 10 intentos por minuto desde la misma conexión (una familia comparte internet)
    customRules: { "/sign-in/username": { window: 60, max: 10 } },
  },
});
