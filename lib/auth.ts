import { betterAuth } from "better-auth";
import { admin, username } from "better-auth/plugins";
import { pool } from "./db.ts";

export const auth = betterAuth({
  database: pool,
  // Nadie se registra solo: las cuentas las crea Dirección
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 8 },
  user: {
    additionalFields: {
      rol: { type: "string", required: true, input: false, defaultValue: "estudiante" },
    },
  },
  // admin() se usa solo para crear cuentas desde el servidor; ningún usuario tiene su rol "admin"
  plugins: [username(), admin()],
});
