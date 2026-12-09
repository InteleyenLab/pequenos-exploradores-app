// Áreas de Explorar. Para abrir un área nueva: poner visible en true (sale en el menú, la portada y el mapa del sitio).
export type Area = {
  slug: "examenes" | "formacion-humana" | "salud" | "cultura" | "tecnologia";
  nombre: string;
  color: string;
  claro: string;
  visible: boolean;
  resumen: string;
  temas: readonly { titulo: string; detalle: string }[];
};

export const AREAS: readonly Area[] = [
  {
    slug: "examenes", nombre: "Preparación de exámenes", color: "#3f4bb0", claro: "#eceefb", visible: true,
    resumen: "Practicar con calma y con método para las pruebas que marcan etapas.",
    temas: [
      { titulo: "Saber 3°, 5°, 7° y 9°", detalle: "Lectura de preguntas y repaso de lo que evalúa cada grado." },
      { titulo: "Saber 11 (ICFES)", detalle: "Plan de estudio por áreas y manejo del tiempo." },
      { titulo: "Validación del bachillerato", detalle: "Repaso ordenado para jóvenes y adultos." },
    ],
  },
  {
    slug: "formacion-humana", nombre: "Formación humana", color: "#a0366f", claro: "#faedf4", visible: true,
    resumen: "Lo que sostiene el estudio: valores, hábitos, familia y proyecto de vida.",
    temas: [
      { titulo: "Valores y convivencia", detalle: "Respeto, trabajo con otros y acoso escolar." },
      { titulo: "Proyecto de vida", detalle: "Conocerse y orientar lo que viene después del colegio." },
      { titulo: "Hábitos y disciplina", detalle: "Organizarse y ser constante sin presión." },
      { titulo: "Familia", detalle: "Cómo acompañar el estudio en casa." },
    ],
  },
  {
    slug: "salud", nombre: "Salud", color: "#c0453d", claro: "#fbeeed", visible: false,
    resumen: "Bienestar del estudiante y su familia.",
    temas: [
      { titulo: "Salud emocional", detalle: "Ansiedad ante exámenes y autoestima." },
      { titulo: "Hábitos", detalle: "Sueño, alimentación, pausas y pantallas." },
      { titulo: "Salud para familias", detalle: "Crianza y cuidado." },
    ],
  },
  {
    slug: "cultura", nombre: "Cultura", color: "#a9571a", claro: "#fbf0e6", visible: false,
    resumen: "Leer, conocer la historia y disfrutar el arte.",
    temas: [
      { titulo: "Lectura y literatura", detalle: "Cuentos y libros de libre acceso." },
      { titulo: "Historia y geografía", detalle: "Colombia y el mundo." },
      { titulo: "Arte y música", detalle: "Talleres y apreciación." },
    ],
  },
  {
    slug: "tecnologia", nombre: "Tecnología", color: "#25639c", claro: "#eaf2f9", visible: false,
    resumen: "Usar el computador y cuidarse en internet.",
    temas: [
      { titulo: "Uso del computador", detalle: "Documentos, hojas de cálculo y presentaciones." },
      { titulo: "Seguridad digital", detalle: "Cuidado de datos y convivencia en internet." },
    ],
  },
];

export const AREAS_VISIBLES = AREAS.filter((a) => a.visible);

export const GRADOS = Array.from({ length: 12 }, (_, g) => ({
  grado: g,
  slug: g === 0 ? "preescolar" : `grado-${g}`,
  corto: g === 0 ? "Preescolar" : `${g}°`,
  nombre: g === 0 ? "Preescolar" : `Grado ${g}°`,
}));
