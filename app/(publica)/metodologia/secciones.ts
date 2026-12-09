// Las páginas de la sección Metodología: se usan en el menú, en los enlaces y en las rutas.
import type { EtapaId } from "../../../lib/metodologia.ts";

export const RUTAS: { slug: string; etapa: EtapaId; nombre: string }[] = [
  { slug: "grados-1-a-3", etapa: "inicial", nombre: "Grados 1° a 3°" },
  { slug: "grados-4-y-5", etapa: "primaria", nombre: "Grados 4° y 5°" },
  { slug: "grados-6-a-9", etapa: "media", nombre: "Grados 6° a 9°" },
  { slug: "grados-10-y-11", etapa: "avanzada", nombre: "Grados 10° y 11°" },
];

export const MATERIAS = [
  { slug: "matematicas", nombre: "Matemáticas" },
  { slug: "lengua", nombre: "Lengua y comunicación" },
  { slug: "biologia", nombre: "Biología" },
] as const;
export type MateriaSlug = (typeof MATERIAS)[number]["slug"];
