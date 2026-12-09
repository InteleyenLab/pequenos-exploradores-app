// Pensum propuesto por área y tema (de los borradores de la docente, en revisión). Solo nombres y grados.
export type TemaPensum = { nombre: string; grados: string };
export type AreaPensum = { nombre: string; temas: TemaPensum[] };
export const PENSUM_MATERIAS: Record<"matematicas" | "lengua" | "biologia", AreaPensum[]> = {
 "lengua": [
  {
   "nombre": "Iniciación a la lectura y escritura",
   "temas": [
    {
     "nombre": "Conciencia fonológica y vocales",
     "grados": "1°"
    },
    {
     "nombre": "Sílabas, consonantes y palabras",
     "grados": "1°–2°"
    },
    {
     "nombre": "Lectura de frases y fluidez inicial",
     "grados": "1°–3°"
    },
    {
     "nombre": "Escritura inicial y trazado con sentido",
     "grados": "1°–2°"
    }
   ]
  },
  {
   "nombre": "Ortografía y puntuación",
   "temas": [
    {
     "nombre": "Acentuación y tilde diacrítica",
     "grados": "3°–8°"
    },
    {
     "nombre": "Letras de confusión frecuente",
     "grados": "3°–7°"
    },
    {
     "nombre": "Puntuación principal (punto, coma y dos puntos)",
     "grados": "3°–9°"
    },
    {
     "nombre": "Signos expresivos y auxiliares",
     "grados": "4°–9°"
    },
    {
     "nombre": "Mayúsculas, siglas y revisión ortográfica",
     "grados": "5°–10°"
    }
   ]
  },
  {
   "nombre": "Gramática y estructura de la lengua",
   "temas": [
    {
     "nombre": "Sustantivo, artículo, adjetivo y pronombre",
     "grados": "2°–6°"
    },
    {
     "nombre": "El verbo: tiempos, persona y modos",
     "grados": "3°–8°"
    },
    {
     "nombre": "Adverbios, preposiciones y conectores",
     "grados": "4°–9°"
    },
    {
     "nombre": "La oración simple",
     "grados": "4°–7°"
    },
    {
     "nombre": "Oración compuesta y cohesión del párrafo",
     "grados": "8°–11°"
    }
   ]
  },
  {
   "nombre": "Vocabulario, semántica y diversidad lingüística",
   "temas": [
    {
     "nombre": "Relaciones de significado entre palabras",
     "grados": "2°–7°"
    },
    {
     "nombre": "Formación de palabras y morfología básica",
     "grados": "4°–8°"
    },
    {
     "nombre": "Variedades del español y registros comunicativos",
     "grados": "6°–10°"
    }
   ]
  },
  {
   "nombre": "Comprensión lectora",
   "temas": [
    {
     "nombre": "Lectura literal: datos, secuencia y vocabulario en contexto",
     "grados": "1°–5°"
    },
    {
     "nombre": "Lectura inferencial: ideas principales y relaciones implícitas",
     "grados": "4°–8°"
    },
    {
     "nombre": "Estrategias de estudio y síntesis",
     "grados": "5°–10°"
    },
    {
     "nombre": "Lectura crítica: postura, evidencias y argumentos",
     "grados": "8°–11°"
    }
   ]
  },
  {
   "nombre": "Tipos de textos y producción escrita",
   "temas": [
    {
     "nombre": "El proceso de escritura",
     "grados": "3°–11°"
    },
    {
     "nombre": "Textos narrativos",
     "grados": "1°–8°"
    },
    {
     "nombre": "Textos informativos y expositivos",
     "grados": "3°–9°"
    },
    {
     "nombre": "Textos funcionales e instructivos",
     "grados": "2°–9°"
    },
    {
     "nombre": "Textos argumentativos y ensayo",
     "grados": "7°–11°"
    }
   ]
  },
  {
   "nombre": "Literatura y análisis literario",
   "temas": [
    {
     "nombre": "Géneros literarios",
     "grados": "4°–9°"
    },
    {
     "nombre": "Recursos expresivos y figuras literarias",
     "grados": "5°–10°"
    },
    {
     "nombre": "Tradición oral y literatura colombiana y latinoamericana",
     "grados": "5°–9°"
    },
    {
     "nombre": "Literatura hispana y universal",
     "grados": "10°–11°"
    }
   ]
  },
  {
   "nombre": "Expresión oral, comunicación y medios",
   "temas": [
    {
     "nombre": "Elementos de la comunicación y escucha activa",
     "grados": "1°–7°"
    },
    {
     "nombre": "Exposición oral",
     "grados": "4°–10°"
    },
    {
     "nombre": "Diálogo, entrevista, mesa redonda y debate",
     "grados": "5°–11°"
    },
    {
     "nombre": "Medios de comunicación, publicidad e internet",
     "grados": "6°–11°"
    }
   ]
  },
  {
   "nombre": "Investigación documental y preparación Saber 11",
   "temas": [
    {
     "nombre": "Búsqueda de fuentes y ética académica",
     "grados": "6°–11°"
    },
    {
     "nombre": "Textos discontinuos e infografías",
     "grados": "5°–11°"
    },
    {
     "nombre": "Estrategias para Lectura Crítica (Saber 11)",
     "grados": "10°–11°"
    }
   ]
  }
 ],
 "biologia": [
  {
   "nombre": "Ciencias Naturales de Primaria (1° a 5°)",
   "temas": [
    {
     "nombre": "Seres vivos, no vivos y ciclos de vida",
     "grados": "1°–3°"
    },
    {
     "nombre": "El cuerpo humano, sentidos y cuidado personal",
     "grados": "1°–5°"
    },
    {
     "nombre": "Plantas, animales y ecosistemas cercanos",
     "grados": "2°–5°"
    },
    {
     "nombre": "Materia, estados y mezclas cotidianas",
     "grados": "2°–5°"
    },
    {
     "nombre": "Fuerza, movimiento, luz, sonido y energía",
     "grados": "3°–5°"
    },
    {
     "nombre": "La Tierra, el agua, el clima y el sistema solar",
     "grados": "1°–5°"
    }
   ]
  },
  {
   "nombre": "Biología (6° a 11°)",
   "temas": [
    {
     "nombre": "La célula, organelos y división celular",
     "grados": "6°–8°"
    },
    {
     "nombre": "Clasificación de los seres vivos y biodiversidad",
     "grados": "6°–8°"
    },
    {
     "nombre": "Nutrición, fotosíntesis y respiración celular",
     "grados": "6°–9°"
    },
    {
     "nombre": "Sistemas del cuerpo humano y regulación",
     "grados": "7°–9°"
    },
    {
     "nombre": "Reproducción, ADN y genética",
     "grados": "8°–10°"
    },
    {
     "nombre": "Evolución, fósiles y origen de las especies",
     "grados": "8°–11°"
    },
    {
     "nombre": "Ecología, ciclos de la materia y ambiente",
     "grados": "6°–11°"
    }
   ]
  },
  {
   "nombre": "Física (6° a 11°)",
   "temas": [
    {
     "nombre": "Medición, método científico y vectores",
     "grados": "6°–10°"
    },
    {
     "nombre": "Cinemática: describir el movimiento",
     "grados": "7°–10°"
    },
    {
     "nombre": "Dinámica: leyes de Newton y equilibrio",
     "grados": "8°–10°"
    },
    {
     "nombre": "Trabajo, potencia, energía y cantidad de movimiento",
     "grados": "9°–10°"
    },
    {
     "nombre": "Fluidos, densidad y presión",
     "grados": "8°–11°"
    },
    {
     "nombre": "Calor, temperatura y termodinámica",
     "grados": "8°–11°"
    },
    {
     "nombre": "Ondas, sonido, óptica, electricidad y magnetismo",
     "grados": "9°–11°"
    }
   ]
  },
  {
   "nombre": "Química (6° a 11°)",
   "temas": [
    {
     "nombre": "Materia, propiedades y separación de mezclas",
     "grados": "6°–9°"
    },
    {
     "nombre": "Estructura atómica y tabla periódica",
     "grados": "7°–10°"
    },
    {
     "nombre": "Enlaces químicos y nomenclatura inorgánica",
     "grados": "8°–10°"
    },
    {
     "nombre": "Reacciones químicas y balanceo",
     "grados": "9°–10°"
    },
    {
     "nombre": "El mol y estequiometría",
     "grados": "10°–11°"
    },
    {
     "nombre": "Soluciones, gases, ácidos, bases y equilibrio",
     "grados": "10°–11°"
    },
    {
     "nombre": "Química orgánica básica y biomoléculas",
     "grados": "11°"
    }
   ]
  },
  {
   "nombre": "Indagación científica y preparación Saber 11",
   "temas": [
    {
     "nombre": "Diseño experimental, variables y gráficas",
     "grados": "6°–11°"
    },
    {
     "nombre": "Ciencia, tecnología, sociedad y simulacros Saber 11",
     "grados": "10°–11°"
    }
   ]
  }
 ],
 "matematicas": [
  {
   "nombre": "Aritmética",
   "temas": [
    {
     "nombre": "Conteo, orden y sistema de numeración decimal",
     "grados": "1°–5°"
    },
    {
     "nombre": "Suma y resta de números naturales",
     "grados": "1°–4°"
    },
    {
     "nombre": "Multiplicación y división de números naturales",
     "grados": "2°–5°"
    },
    {
     "nombre": "Múltiplos, divisores, números primos, MCM y MCD",
     "grados": "4°–6°"
    },
    {
     "nombre": "Fracciones: sentido, lectura y equivalencia",
     "grados": "3°–6°"
    },
    {
     "nombre": "Operaciones con fracciones",
     "grados": "4°–7°"
    },
    {
     "nombre": "Números decimales y sus operaciones",
     "grados": "4°–6°"
    },
    {
     "nombre": "Números enteros y recta numérica",
     "grados": "6°–7°"
    },
    {
     "nombre": "Potencias, raíces y notación científica",
     "grados": "6°–9°"
    },
    {
     "nombre": "Jerarquía de las operaciones y signos de agrupación",
     "grados": "6°–8°"
    },
    {
     "nombre": "Razones, proporciones y regla de tres",
     "grados": "6°–8°"
    },
    {
     "nombre": "Porcentajes y matemática financiera cotidiana",
     "grados": "5°–9°"
    }
   ]
  },
  {
   "nombre": "Álgebra",
   "temas": [
    {
     "nombre": "Lenguaje algebraico y expresiones",
     "grados": "7°–8°"
    },
    {
     "nombre": "Términos semejantes y operaciones con polinomios",
     "grados": "8°–9°"
    },
    {
     "nombre": "Productos notables",
     "grados": "8°–9°"
    },
    {
     "nombre": "Factorización de expresiones algebraicas",
     "grados": "8°–9°"
    },
    {
     "nombre": "Ecuaciones lineales",
     "grados": "6°–9°"
    },
    {
     "nombre": "Sistemas de ecuaciones lineales",
     "grados": "9°–10°"
    },
    {
     "nombre": "Desigualdades e inecuaciones lineales",
     "grados": "8°–11°"
    },
    {
     "nombre": "Ecuaciones cuadráticas y fracciones algebraicas",
     "grados": "9°–10°"
    }
   ]
  },
  {
   "nombre": "Geometría y Medición",
   "temas": [
    {
     "nombre": "Ubicación espacial, puntos, rectas y ángulos",
     "grados": "1°–7°"
    },
    {
     "nombre": "Triángulos y teorema de Pitágoras",
     "grados": "4°–9°"
    },
    {
     "nombre": "Polígonos, perímetro y área",
     "grados": "3°–8°"
    },
    {
     "nombre": "Circunferencia y círculo",
     "grados": "5°–9°"
    },
    {
     "nombre": "Cuerpos geométricos, área superficial y volumen",
     "grados": "5°–9°"
    },
    {
     "nombre": "Congruencia, semejanza y transformaciones en el plano",
     "grados": "6°–9°"
    },
    {
     "nombre": "Magnitudes, tiempo y conversión de unidades",
     "grados": "1°–7°"
    },
    {
     "nombre": "Geometría analítica (recta y cónicas)",
     "grados": "10°–11°"
    }
   ]
  },
  {
   "nombre": "Trigonometría",
   "temas": [
    {
     "nombre": "Ángulos, radianes y razones trigonométricas",
     "grados": "10°"
    },
    {
     "nombre": "Resolución de triángulos rectángulos y oblicuángulos",
     "grados": "10°"
    },
    {
     "nombre": "Circunferencia unitaria y gráficas trigonométricas",
     "grados": "10°–11°"
    },
    {
     "nombre": "Identidades y ecuaciones trigonométricas",
     "grados": "10°–11°"
    }
   ]
  },
  {
   "nombre": "Proporcionalidad, Sucesiones y Funciones",
   "temas": [
    {
     "nombre": "Plano cartesiano, relaciones y concepto de función",
     "grados": "7°–11°"
    },
    {
     "nombre": "Función lineal y función afín",
     "grados": "8°–9°"
    },
    {
     "nombre": "Función cuadrática",
     "grados": "9°–11°"
    },
    {
     "nombre": "Funciones polinomiales, racionales, exponenciales y logarítmicas",
     "grados": "10°–11°"
    },
    {
     "nombre": "Sucesiones, patrones y progresiones",
     "grados": "6°–11°"
    }
   ]
  },
  {
   "nombre": "Probabilidad, Estadística y Lógica",
   "temas": [
    {
     "nombre": "Recolección, conteo y organización de datos",
     "grados": "1°–6°"
    },
    {
     "nombre": "Tablas de frecuencia y gráficos estadísticos",
     "grados": "2°–10°"
    },
    {
     "nombre": "Medidas de tendencia central",
     "grados": "5°–9°"
    },
    {
     "nombre": "Medidas de dispersión y posición",
     "grados": "9°–11°"
    },
    {
     "nombre": "Técnicas de conteo y probabilidad",
     "grados": "5°–11°"
    },
    {
     "nombre": "Razonamiento lógico y preparación tipo Saber 11",
     "grados": "8°–11°"
    }
   ]
  },
  {
   "nombre": "Pre-cálculo y Cálculo (Profundización 11° / Preparatoria)",
   "temas": [
    {
     "nombre": "Idea intuitiva y cálculo de límites",
     "grados": "11°"
    },
    {
     "nombre": "Continuidad y tasas de cambio",
     "grados": "11°"
    },
    {
     "nombre": "Derivada y aplicaciones",
     "grados": "11°"
    },
    {
     "nombre": "Idea intuitiva de integral",
     "grados": "11°"
    }
   ]
  }
 ]
};
