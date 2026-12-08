# Plataforma Exploradores (versión real)

Next.js + Better Auth + PostgreSQL (proyecto `exploradores` en Neon).

## Usar en este computador
```
npm run dev
```
Abrir http://localhost:3100. Las cuentas de prueba están en `cuentas-prueba.local.txt`.

## Otros comandos
- `npm run db`: crea las tablas (y cuentas de prueba si la base está vacía).
- `npm test`: pruebas de permisos contra la base de pruebas.
- `npm run build`: compila para producción.

## Dónde está cada cosa
- `lib/reglas.ts`: roles, permisos, planes, pasos y texto de autorización.
- `lib/escuela.ts`: operaciones sobre los datos; cada una comprueba el permiso.
- `lib/auth.ts`: cuentas. El registro público está cerrado; las crea Dirección.
- `app/`: pantallas.

## Primera entrega (hecha)
Inicio de sesión por rol, inscripción, docentes, plan, pago, autorización y claves nuevas.

## Falta
- Diagnóstico, práctica, ficha y clases (segunda entrega; el motor está en `../plataforma/engine.js`).
- Antes de usar datos reales: texto de autorización revisado por un abogado, cambio de clave
  en el primer ingreso, borrado de datos a pedido y base de producción separada de la de pruebas.

## No compartir
`.env.local` (acceso a la base) y `cuentas-prueba.local.txt`.
