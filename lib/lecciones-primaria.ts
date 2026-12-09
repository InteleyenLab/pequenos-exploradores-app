import type { EtapaId } from "./metodologia.ts";

export const SKILLS_LECCION_PRIMARIA = [
  // 1°
  "CON1", "FIG1", "POS1", "CAL1", "CMP1", "CLA1", "PIC1",
  // 2°
  "MUL2", "MIT2", "LAD2", "REL2", "MED2", "DIN2", "TAB2",
  // 3°
  "DIV3", "FRA3", "PRO3", "ANR3", "GKL3", "LEE3", "POS3",
  // 4°
  "DEC4", "MIL4", "MUD4", "TRI4", "BAR4", "MOD4",
  // 5°
  "DRM5", "FCA5", "POC5", "ATP5", "VOL5", "CNV5", "CIR5", "DAD5",
] as const;

export type SkillLeccionPrimaria = (typeof SKILLS_LECCION_PRIMARIA)[number];

export type ColorLeccion = "teal" | "pink" | "orange" | "lime";

export type Manipulable =
  | {
      tipo: "fichas";
      modo: "secuencia" | "fila" | "montones" | "grupos" | "reparto" | "dos_pasos" | "bolsa" | "saltos" | "frecuencias";
      etiqueta: string;
      meta: number;
      grupos?: number;
      porGrupo?: number;
      inicial?: number;
      items?: { etiqueta: string; cantidad: number; color: ColorLeccion }[];
      datos?: number[];
      etiquetaPosicion?: string;
    }
  | {
      tipo: "poligono";
      lados: 3 | 4 | 5 | 6;
      ancho?: number;
      contar: "lados" | "vertices" | "rectos" | "perimetro";
      medidas?: number[];
      nombreFigura: string;
    }
  | {
      tipo: "barra_medida";
      modo: "comparar" | "escala" | "decimos" | "millones" | "operar_decimal";
      tituloA: string;
      tituloB: string;
      valorA: number;
      valorB: number;
      unidad: string;
      factor: number;
      meta: number;
      paso?: number;
      divisor?: number;
    }
  | {
      tipo: "tiempo_dinero";
      modo: "calendario" | "reloj" | "billetes";
      valorInicial: number;
      paso: number;
      meta: number;
      unidad: string;
      etiquetaPaso: string;
      extra?: number;
    }
  | {
      tipo: "barras_graf";
      modo: "pictograma" | "barras" | "tabla" | "lineas";
      unidadValor: number;
      series: { nombre: string; inicial: number; meta: number; color: ColorLeccion }[];
    }
  | {
      tipo: "fraccion_circular";
      modo: "pizza" | "conjunto" | "cuadricula100" | "encuesta" | "dado";
      totalPartes: number;
      metaPintar: number;
      denominadorTexto: string;
      etiquetaPieza: string;
      totalCantidad?: number;
    }
  | {
      tipo: "area_malla";
      base: number;
      altura: number;
      unidad: string;
    }
  | {
      tipo: "cubos_3d";
      largo: number;
      ancho: number;
      metaCapas: number;
    };

export type LeccionPrimaria = {
  skill: SkillLeccionPrimaria;
  grado: 1 | 2 | 3 | 4 | 5;
  etapa: Extract<EtapaId, "inicial" | "primaria">;
  titulo: string;
  color: ColorLeccion;
  mira: {
    guia: string;
    destacado: string;
  };
  toca: {
    guiaInicio: string;
    guiaLogro: string;
    metaTexto: string;
    manipulable: Manipulable;
  };
  descubre: {
    pasos: [string, string, string];
    regla: string;
  };
};

export const LECCIONES_PRIMARIA: Record<SkillLeccionPrimaria, LeccionPrimaria> = {
  // ================= 1° (Inicial) =================
  CON1: {
    skill: "CON1",
    grado: 1,
    etapa: "inicial",
    titulo: "Contar, leer y escribir hasta 100",
    color: "teal",
    mira: {
      guia: "Mira las fichas sobre la mesa. Cada paso suma una ficha más para llegar al número que sigue.",
      destacado: "Despues de un número va el que tiene una ficha más.",
    },
    toca: {
      guiaInicio: "Toca el botón de agregar ficha hasta completar 15 y mira cómo sube el número de uno en uno.",
      guiaLogro: "¡Muy bien! Llegaste al 15 dando un paso cada vez.",
      metaTexto: "Completa hasta el número 15.",
      manipulable: { tipo: "fichas", modo: "secuencia", etiqueta: "Agregar 1 ficha", inicial: 10, meta: 15 },
    },
    descubre: {
      pasos: [
        "Si empiezas en 14 y pones 1 ficha más, llegas a 15.",
        "Si quitas 1 ficha a 15, retrocedes a 14.",
        "Cada número vive entre el de antes y el de después.",
      ],
      regla: "Después es uno más (+ 1). Antes es uno menos (- 1).",
    },
  },
  FIG1: {
    skill: "FIG1",
    grado: 1,
    etapa: "inicial",
    titulo: "Figuras planas y cuerpos",
    color: "orange",
    mira: {
      guia: "Las figuras tienen rayitas rectas en su borde. Cada rayita recta se llama lado.",
      destacado: "Vamos a recorrer el borde de una figura con el dedo.",
    },
    toca: {
      guiaInicio: "Toca cada lado del pentágono para iluminarlo y contarlos todos sin saltarte ninguno.",
      guiaLogro: "¡Listo! Contaste los 5 lados de todo el borde.",
      metaTexto: "Ilumina los 5 lados del pentágono.",
      manipulable: { tipo: "poligono", lados: 5, contar: "lados", nombreFigura: "pentágono" },
    },
    descubre: {
      pasos: [
        "Un triángulo tiene 3 lados rectos.",
        "Un cuadrado y un rectángulo tienen 4 lados.",
        "Un pentágono tiene 5 lados y un hexágono tiene 6.",
      ],
      regla: "Para saber el nombre de una figura plana, cuenta sus lados uno por uno.",
    },
  },
  POS1: {
    skill: "POS1",
    grado: 1,
    etapa: "inicial",
    titulo: "Arriba, abajo, izquierda y derecha",
    color: "pink",
    mira: {
      guia: "Seis amigos hacen una fila. El puesto de Luis cambia según el lado desde donde empieces a contar.",
      destacado: "No es igual contar desde la izquierda que desde la derecha.",
    },
    toca: {
      guiaInicio: "Toca cada niño desde el final de la fila hasta llegar a Luis para saber su puesto desde la derecha.",
      guiaLogro: "¡Lo lograste! Contando desde la derecha, Luis es el número 5.",
      metaTexto: "Cuenta desde la derecha hasta llegar a Luis (2.º desde la izquierda en fila de 6).",
      manipulable: { tipo: "fichas", modo: "fila", etiqueta: "Contar desde la derecha", inicial: 0, meta: 5, grupos: 6, porGrupo: 2, etiquetaPosicion: "Luis" },
    },
    descubre: {
      pasos: [
        "En una fila de 6 niños, si Luis es el 2 desde la izquierda, solo queda 1 niño antes de él.",
        "Por el otro lado quedan 4 niños delante de él.",
        "Contando desde la derecha, Luis ocupa el puesto 5.",
      ],
      regla: "Para no olvidar al niño, cuéntalo también cuando llegues a él.",
    },
  },
  CAL1: {
    skill: "CAL1",
    grado: 1,
    etapa: "inicial",
    titulo: "Días, meses y calendario",
    color: "lime",
    mira: {
      guia: "Cada hoja semanal del calendario tiene siempre 7 días completos, de lunes a domingo.",
      destacado: "Si avanzas varias semanas, sumas grupos de 7 días.",
    },
    toca: {
      guiaInicio: "Toca para agregar semanas completas en el calendario hasta juntar 3 semanas (21 días).",
      guiaLogro: "¡Genial! Tres semanas completas suman 21 días.",
      metaTexto: "Completa 3 semanas en el calendario.",
      manipulable: { tipo: "tiempo_dinero", modo: "calendario", valorInicial: 1, paso: 1, meta: 3, unidad: "semanas", etiquetaPaso: "Sumar 1 semana (7 días)", extra: 7 },
    },
    descubre: {
      pasos: [
        "1 semana tiene 7 días.",
        "2 semanas son 7 + 7 = 14 días.",
        "3 semanas son 7 + 7 + 7 = 21 días.",
      ],
      regla: "Una semana siempre vale 7 días. Un año siempre vale 12 meses.",
    },
  },
  CMP1: {
    skill: "CMP1",
    grado: 1,
    etapa: "inicial",
    titulo: "Comparar largo, peso y capacidad",
    color: "teal",
    mira: {
      guia: "Mira estas dos cintas medidas con cubos. La cinta roja es más larga que la cinta azul.",
      destacado: "Para saber cuánto sobra, iguala las dos cintas cubo por cubo.",
    },
    toca: {
      guiaInicio: "Alarga la barra de comparación hasta completar los 4 cubos que le sobran a la cinta roja (de 6 a 10).",
      guiaLogro: "¡Exacto! A la cinta roja le sobran 4 cubos más que a la azul.",
      metaTexto: "Encuentra los 4 cubos de más.",
      manipulable: { tipo: "barra_medida", modo: "comparar", tituloA: "Cinta roja", tituloB: "Cinta azul", valorA: 10, valorB: 6, unidad: "cubos", factor: 1, meta: 4 },
    },
    descubre: {
      pasos: [
        "La cinta roja mide 10 cubos y la azul mide 6 cubos.",
        "Las dos comparten 6 cubos del mismo largo.",
        "Lo que queda sin pareja son 10 - 6 = 4 cubos.",
      ],
      regla: "Para saber cuánto más mide una cinta, quita el largo menor al mayor.",
    },
  },
  CLA1: {
    skill: "CLA1",
    grado: 1,
    etapa: "inicial",
    titulo: "Clasificar y contar objetos",
    color: "orange",
    mira: {
      guia: "Tenemos frutas de tres colores separadas en grupos. Primero ordenamos por color y después juntamos.",
      destacado: "Juntar todos los montones te da el total.",
    },
    toca: {
      guiaInicio: "Toca cada montón de frutas para pasarlo a la canasta grande y sumar las 9 frutas.",
      guiaLogro: "¡Perfecto! Juntaste los tres grupos y hay 9 frutas en total.",
      metaTexto: "Reúne los 3 grupos de frutas en la canasta.",
      manipulable: {
        tipo: "fichas",
        modo: "montones",
        etiqueta: "Guardar en canasta",
        meta: 3,
        items: [
          { etiqueta: "3 rojas", cantidad: 3, color: "pink" },
          { etiqueta: "2 verdes", cantidad: 2, color: "lime" },
          { etiqueta: "4 naranjas", cantidad: 4, color: "orange" },
        ],
      },
    },
    descubre: {
      pasos: [
        "Primero junta dos grupos: 3 + 2 = 5.",
        "Después suma el tercer grupo: 5 + 4 = 9.",
        "No importa por cuál color empieces, el total siempre da igual.",
      ],
      regla: "Para contar varios grupos, júntalos de dos en dos sin olvidar ninguno.",
    },
  },
  PIC1: {
    skill: "PIC1",
    grado: 1,
    etapa: "inicial",
    titulo: "Pictogramas",
    color: "pink",
    mira: {
      guia: "En una tabla con dibujos, un solo dibujo puede valer más de un voto. ¡Fíjate en la clave!",
      destacado: "Cada estrella vale 5 votos.",
    },
    toca: {
      guiaInicio: "Toca para agregar dibujos al gato hasta completar 3 estrellas (15 votos).",
      guiaLogro: "¡Así se hace! Tres dibujos de 5 votos valen 15 votos.",
      metaTexto: "Completa 3 dibujos de 5 votos para el gato.",
      manipulable: {
        tipo: "barras_graf",
        modo: "pictograma",
        unidadValor: 5,
        series: [
          { nombre: "Gato", inicial: 1, meta: 3, color: "pink" },
          { nombre: "Perro", inicial: 2, meta: 2, color: "teal" },
        ],
      },
    },
    descubre: {
      pasos: [
        "Mira cuánto vale cada dibujo: aquí cada uno vale 5.",
        "Cuenta de 5 en 5 por cada dibujo del gato: 5, 10, 15.",
        "Son 15 votos, no 3.",
      ],
      regla: "Nunca cuentes solo los dibujos; repite el valor de cada dibujo.",
    },
  },

  // ================= 2° (Inicial) =================
  MUL2: {
    skill: "MUL2",
    grado: 2,
    etapa: "inicial",
    titulo: "Multiplicar como sumas repetidas",
    color: "teal",
    mira: {
      guia: "Cuando todos los grupos tienen la misma cantidad de fichas, puedes sumar de salto en salto.",
      destacado: "4 grupos de 3 es sumar 3 + 3 + 3 + 3.",
    },
    toca: {
      guiaInicio: "Toca para armar 4 bolsas con 3 fichas cada una y mira cómo crece la suma.",
      guiaLogro: "¡Excelente! 4 bolsas de 3 fichas suman 12 fichas.",
      metaTexto: "Arma 4 bolsas de 3 fichas.",
      manipulable: { tipo: "fichas", modo: "grupos", etiqueta: "Agregar 1 bolsa de 3", inicial: 1, meta: 4, porGrupo: 3 },
    },
    descubre: {
      pasos: [
        "1 bolsa tiene 3 fichas; 2 bolsas tienen 6.",
        "3 bolsas tienen 9; 4 bolsas tienen 12.",
        "Eso se escribe corto como 4 × 3 = 12.",
      ],
      regla: "Multiplicar es una forma rápida de sumar el mismo número varias veces.",
    },
  },
  MIT2: {
    skill: "MIT2",
    grado: 2,
    etapa: "inicial",
    titulo: "Mitades y cuartos",
    color: "orange",
    mira: {
      guia: "Repartir por la mitad es hacer 2 montones exactamente iguales. Hacer cuartos es hacer 4 iguales.",
      destacado: "Cada montón debe recibir la misma cantidad.",
    },
    toca: {
      guiaInicio: "Toca para repartir las 12 fichas una por una en 4 vasos iguales hasta llenar los 4 vasos.",
      guiaLogro: "¡Muy bien! Al repartir 12 en 4 vasos iguales, cada vaso queda con 3 fichas.",
      metaTexto: "Reparte las 12 fichas en 4 vasos iguales.",
      manipulable: { tipo: "fichas", modo: "reparto", etiqueta: "Repartir una ronda", inicial: 0, meta: 3, grupos: 4, porGrupo: 12 },
    },
    descubre: {
      pasos: [
        "La mitad de 12 reparte en 2 grupos: 6 en cada uno.",
        "Un cuarto de 12 reparte en 4 grupos: 3 en cada uno.",
        "Entre más grupos hagas, menos fichas caben en cada vaso.",
      ],
      regla: "Mitad = repartir entre 2. Cuarto = repartir entre 4.",
    },
  },
  LAD2: {
    skill: "LAD2",
    grado: 2,
    etapa: "inicial",
    titulo: "Lados y vértices",
    color: "pink",
    mira: {
      guia: "Las esquinas donde se juntan dos lados se llaman vértices. Una figura tiene igual número de lados y esquinas.",
      destacado: "Vamos a tocar cada esquina del cuadrado.",
    },
    toca: {
      guiaInicio: "Toca las 4 esquinas (vértices) del cuadrado para marcarlas con un punto brillante.",
      guiaLogro: "¡Genial! Marcaste los 4 vértices. Si dibujas 2 cuadrados iguales tendrías 8.",
      metaTexto: "Toca los 4 vértices del cuadrado.",
      manipulable: { tipo: "poligono", lados: 4, contar: "vertices", nombreFigura: "cuadrado" },
    },
    descubre: {
      pasos: [
        "Un cuadrado tiene 4 lados y 4 vértices (esquinas).",
        "Si hay 3 cuadrados separados, cuentas 4 + 4 + 4 = 12.",
        "Repite las esquinas de una figura por la cantidad de figuras.",
      ],
      regla: "Cuenta cuántos vértices tiene una figura y repite ese número para varias iguales.",
    },
  },
  REL2: {
    skill: "REL2",
    grado: 2,
    etapa: "inicial",
    titulo: "El reloj y las horas",
    color: "lime",
    mira: {
      guia: "El reloj da vueltas hasta el 12. Cuando la manecilla corta pasa del 12, vuelve a empezar en el 1.",
      destacado: "Después de las 12 en punto sigue la 1 en punto.",
    },
    toca: {
      guiaInicio: "El reloj está en las 10. Toca el botón de +1 hora 4 veces para ver a qué hora llega al pasar por el 12.",
      guiaLogro: "¡Correcto! Cuatro horas después de las 10 son las 2.",
      metaTexto: "Avanza 4 horas desde las 10 hasta las 2.",
      manipulable: { tipo: "tiempo_dinero", modo: "reloj", valorInicial: 10, paso: 1, meta: 4, unidad: "horas", etiquetaPaso: "Avanzar 1 hora" },
    },
    descubre: {
      pasos: [
        "Desde las 10: un paso es las 11, otro paso es las 12.",
        "Al pasar del 12 vuelves a contar desde la 1.",
        "Un paso más es la 1 y el cuarto paso son las 2.",
      ],
      regla: "El reloj da la vuelta en el 12: después del 12 siempre viene la 1.",
    },
  },
  MED2: {
    skill: "MED2",
    grado: 2,
    etapa: "inicial",
    titulo: "Medir en centímetros y metros",
    color: "teal",
    mira: {
      guia: "Un metro completo es una cinta larga formada por 100 centímetros juntitos.",
      destacado: "1 metro = 100 centímetros.",
    },
    toca: {
      guiaInicio: "Estira la cinta metro por metro hasta llegar a 3 metros y mira cómo se suman de 100 en 100 cm.",
      guiaLogro: "¡Perfecto! 3 metros completos miden 300 cm.",
      metaTexto: "Llega a 3 metros (300 cm).",
      manipulable: { tipo: "barra_medida", modo: "escala", tituloA: "Cinta métrica", tituloB: "Equivalencia", valorA: 1, valorB: 100, unidad: "m", factor: 100, meta: 3 },
    },
    descubre: {
      pasos: [
        "1 metro son 100 centímetros.",
        "2 metros son 100 + 100 = 200 centímetros.",
        "3 metros son 300 centímetros.",
      ],
      regla: "Para pasar metros a centímetros, cuenta de 100 en 100 (o agrega dos ceros).",
    },
  },
  DIN2: {
    skill: "DIN2",
    grado: 2,
    etapa: "inicial",
    titulo: "El dinero colombiano",
    color: "orange",
    mira: {
      guia: "En la tienda pagas con un billete grande y recibes de devuelta lo que sobra después de descontar el precio.",
      destacado: "Devuelta = lo que pagas menos lo que cuesta.",
    },
    toca: {
      guiaInicio: "Tienes un billete de $10.000. Toca para descontar $6.500 paso a paso y ver cuánto te devuelven.",
      guiaLogro: "¡Exacto! Si pagas $10.000 y gastas $6.500, te devuelven $3.500.",
      metaTexto: "Descuenta el gasto hasta completar los $6.500.",
      manipulable: { tipo: "tiempo_dinero", modo: "billetes", valorInicial: 10000, paso: 500, meta: 13, unidad: "pesos", etiquetaPaso: "Pagar $500", extra: 6500 },
    },
    descubre: {
      pasos: [
        "Empiezas con $10.000.",
        "Quitas primero los $6.000: quedan $4.000.",
        "Quitas los $500 que faltan: quedan $3.500.",
      ],
      regla: "Para calcular las vueltas rápido, quita primero los miles completos y luego las monedas.",
    },
  },
  TAB2: {
    skill: "TAB2",
    grado: 2,
    etapa: "inicial",
    titulo: "Tablas de conteo y gráficos de barras",
    color: "pink",
    mira: {
      guia: "En un gráfico de barras, la barra más alta muestra qué ganó más votos. Podemos comparar dos barras restando.",
      destacado: "Compara hasta dónde llega cada barra.",
    },
    toca: {
      guiaInicio: "Toca la barra de Fútbol para subirla hasta 9 votos y compararla con Natación (5 votos).",
      guiaLogro: "¡Bien hecho! Fútbol llega a 9 y Natación a 5: son 4 niños más.",
      metaTexto: "Sube la barra de Fútbol hasta 9 votos.",
      manipulable: {
        tipo: "barras_graf",
        modo: "barras",
        unidadValor: 1,
        series: [
          { nombre: "Fútbol", inicial: 5, meta: 9, color: "teal" },
          { nombre: "Natación", inicial: 5, meta: 5, color: "orange" },
        ],
      },
    },
    descubre: {
      pasos: [
        "Lee el número donde termina la barra alta: 9.",
        "Lee donde termina la barra corta: 5.",
        "Resta 9 - 5 = 4 para saber cuántos más hay.",
      ],
      regla: "La barra más alta tiene más. La diferencia se halla restando la corta de la alta.",
    },
  },

  // ================= 3° (Inicial) =================
  DIV3: {
    skill: "DIV3",
    grado: 3,
    etapa: "inicial",
    titulo: "Dividir como repartir",
    color: "teal",
    mira: {
      guia: "Dividir es repartir en partes iguales sin que sobre nada en un grupo más grande que otro.",
      destacado: "Cada reparto es una multiplicación al revés.",
    },
    toca: {
      guiaInicio: "Reparte los 15 caramelos en 3 amigos tocando para dar una ronda de a uno por amigo hasta acabar.",
      guiaLogro: "¡Listo! Con 5 rondas, cada amigo recibe 5 caramelos.",
      metaTexto: "Reparte los 15 caramelos en partes iguales entre 3 amigos.",
      manipulable: { tipo: "fichas", modo: "reparto", etiqueta: "Dar 1 caramelo a cada uno", inicial: 0, meta: 5, grupos: 3, porGrupo: 15 },
    },
    descubre: {
      pasos: [
        "Repartir 15 entre 3 da 5 para cada amigo.",
        "Comprueba con la tabla del 3: 3 × 5 = 15.",
        "Si conoces la tabla, conoces el reparto.",
      ],
      regla: "Dividir entre 3 pregunta: ¿qué número por 3 da el total?",
    },
  },
  FRA3: {
    skill: "FRA3",
    grado: 3,
    etapa: "inicial",
    titulo: "Fracciones con dibujos",
    color: "orange",
    mira: {
      guia: "Una pizza entera está partida en partes iguales. Cuando te comes unas partes, puedes ver cuántas quedan.",
      destacado: "Todas las partes juntas forman el total.",
    },
    toca: {
      guiaInicio: "Toca 3 porciones de esta pizza de 8 partes para comértelas y ver cuántas quedan.",
      guiaLogro: "¡Exacto! De 8 partes comiste 3 y quedaron 5 partes.",
      metaTexto: "Marca 3 partes comidas de la pizza de 8 porciones.",
      manipulable: { tipo: "fraccion_circular", modo: "pizza", totalPartes: 8, metaPintar: 3, denominadorTexto: "octavos", etiquetaPieza: "parte" },
    },
    descubre: {
      pasos: [
        "Al empezar había 8 partes iguales.",
        "Quitaste 3 partes: 8 - 3 = 5.",
        "Quedaron 5 partes de las 8 totales.",
      ],
      regla: "Lo que queda es el total de partes menos las partes que ya usaste.",
    },
  },
  PRO3: {
    skill: "PRO3",
    grado: 3,
    etapa: "inicial",
    titulo: "Problemas de dos pasos",
    color: "pink",
    mira: {
      guia: "Algunos cuentos tienen dos momentos: primero pasan cosas que suman, y después cosas que quitan.",
      destacado: "Haz un paso primero y con ese número haz el segundo.",
    },
    toca: {
      guiaInicio: "Ana tiene 12 figuritas. Toca Paso 1 (compra 6) y luego Paso 2 (regala 4) para ver cuántas le quedan.",
      guiaLogro: "¡Muy bien! 12 + 6 = 18, y luego 18 - 4 = 14 figuritas.",
      metaTexto: "Completa los dos pasos de la historia de Ana.",
      manipulable: {
        tipo: "fichas",
        modo: "dos_pasos",
        etiqueta: "Hacer siguiente paso",
        meta: 2,
        inicial: 12,
        datos: [6, -4],
      },
    },
    descubre: {
      pasos: [
        "Lee el primer cambio: tenía 12 y compró 6 -> 18.",
        "Usa ese 18 para el segundo cambio: regaló 4.",
        "18 - 4 = 14 figuritas al final.",
      ],
      regla: "Un problema largo es solo dos problemas cortitos seguidos.",
    },
  },
  ANR3: {
    skill: "ANR3",
    grado: 3,
    etapa: "inicial",
    titulo: "Ángulos rectos y rectas paralelas",
    color: "lime",
    mira: {
      guia: "Una esquina cuadrada como la de una hoja de papel se llama ángulo recto. Un rectángulo tiene 4.",
      destacado: "Busca las esquinas en L perfecta.",
    },
    toca: {
      guiaInicio: "Toca las 4 esquinas rectas de este rectángulo para comprobar que todas forman una L perfecta.",
      guiaLogro: "¡Listo! Un rectángulo tiene 4 ángulos rectos. En 2 rectángulos habrá 8.",
      metaTexto: "Marca las 4 esquinas rectas del rectángulo.",
      manipulable: { tipo: "poligono", lados: 4, ancho: 1.5, contar: "rectos", nombreFigura: "rectángulo" },
    },
    descubre: {
      pasos: [
        "Cada cuadrado o rectángulo tiene 4 esquinas rectas.",
        "Si hay 3 figuras, sumas 4 + 4 + 4 = 12.",
        "También las líneas opuestas nunca se cruzan: son paralelas.",
      ],
      regla: "Cada cuadrado y rectángulo trae 4 ángulos rectos; multiplica por el número de figuras.",
    },
  },
  GKL3: {
    skill: "GKL3",
    grado: 3,
    etapa: "inicial",
    titulo: "Gramos, kilos y litros",
    color: "teal",
    mira: {
      guia: "Un paquete de 1 kilo equivale a 1.000 gramos pequeños. Igual pasa con 1 litro: son 1.000 mililitros.",
      destacado: "1 kilo = 1.000 gramos.",
    },
    toca: {
      guiaInicio: "Agrega bolsas de 1 kilo en la balanza hasta completar 4 kilos y mira cómo suben los gramos de mil en mil.",
      guiaLogro: "¡Exacto! 4 bolsas de 1 kilo pesan 4.000 gramos.",
      metaTexto: "Sube hasta 4 kilos (4.000 gramos).",
      manipulable: { tipo: "barra_medida", modo: "escala", tituloA: "Bolsas de kilo", tituloB: "Peso en gramos", valorA: 1, valorB: 1000, unidad: "kg", factor: 1000, meta: 4 },
    },
    descubre: {
      pasos: [
        "1 kilo pesa 1.000 gramos.",
        "2 kilos pesan 2.000 gramos; 3 kilos pesan 3.000 gramos.",
        "4 kilos pesan 4.000 gramos.",
      ],
      regla: "Para pasar kilos a gramos (o litros a mililitros), cuenta de mil en mil.",
    },
  },
  LEE3: {
    skill: "LEE3",
    grado: 3,
    etapa: "inicial",
    titulo: "Leer tablas y gráficos",
    color: "orange",
    mira: {
      guia: "Una tabla ordena números por días o categorías. Para el total general se suman todos los renglones.",
      destacado: "Lee cada día sin saltarte ninguno.",
    },
    toca: {
      guiaInicio: "Toca cada día de la tabla de biblioteca para ir sumando los libros prestados del lunes al miércoles.",
      guiaLogro: "¡Perfecto! 8 + 10 + 7 = 25 libros prestados en total.",
      metaTexto: "Suma los libros de los 3 días de la tabla.",
      manipulable: {
        tipo: "barras_graf",
        modo: "tabla",
        unidadValor: 1,
        series: [
          { nombre: "Lunes", inicial: 0, meta: 8, color: "teal" },
          { nombre: "Martes", inicial: 0, meta: 10, color: "pink" },
          { nombre: "Miércoles", inicial: 0, meta: 7, color: "orange" },
        ],
      },
    },
    descubre: {
      pasos: [
        "Anota lunes (8) y martes (10): van 18.",
        "Suma el miércoles (7): 18 + 7 = 25.",
        "Marca cada renglón leído para no repetir ni olvidar.",
      ],
      regla: "Suma fila por fila, de dos en dos, hasta completar toda la tabla.",
    },
  },
  POS3: {
    skill: "POS3",
    grado: 3,
    etapa: "inicial",
    titulo: "Posible e imposible",
    color: "pink",
    mira: {
      guia: "Imagina una bolsa cerrada con bolas rojas y azules. ¿Cuántas debes sacar sin mirar para estar 100 % seguro de tener una roja?",
      destacado: "Piensa siempre en tu peor suerte.",
    },
    toca: {
      guiaInicio: "Saca bolas de la bolsa una por una: imagina que salen las 4 azules primero, y saca 1 más para asegurar la roja.",
      guiaLogro: "¡Eso es! Con 5 bolas sacadas, al menos 1 tiene que ser roja.",
      metaTexto: "Saca bolas hasta estar seguro de tener una roja.",
      manipulable: { tipo: "fichas", modo: "bolsa", etiqueta: "Sacar 1 bola sin mirar", inicial: 0, meta: 5, grupos: 4, porGrupo: 2 },
    },
    descubre: {
      pasos: [
        "Hay 4 bolas azules y 2 rojas en la bolsa.",
        "Tu peor suerte es sacar primero todas las 4 azules.",
        "La bola número 5 obligatoriamente es roja.",
      ],
      regla: "Cuenta todas las del otro color y suma 1 para asegurar la que quieres.",
    },
  },

  // ================= 4° (Primaria) =================
  DEC4: {
    skill: "DEC4",
    grado: 4,
    etapa: "primaria",
    titulo: "Introducción a los decimales",
    color: "teal",
    mira: {
      guia: "Cuando partes 1 metro en 10 partes iguales, cada parte es un décimo (0,1 m). Con 10 décimos armas 1 entero.",
      destacado: "1 entero completo siempre equivale a 10 décimos.",
    },
    toca: {
      guiaInicio: "Mide una cinta de 2,4 metros: arma los 2 enteros (20 décimos) y suma los 4 décimos sueltos hasta llegar a 24.",
      guiaLogro: "¡Excelente! En 2,4 metros hay exactamente 24 décimos de metro.",
      metaTexto: "Completa los 24 décimos de 2,4 metros.",
      manipulable: { tipo: "barra_medida", modo: "decimos", tituloA: "Enteros (2)", tituloB: "Décimos sueltos (0,4)", valorA: 2, valorB: 4, unidad: "décimos", factor: 10, meta: 24 },
    },
    descubre: {
      pasos: [
        "Cada metro entero se parte en 10 décimos: 2 × 10 = 20 décimos.",
        "El número después de la coma indica los décimos sueltos: 4.",
        "20 + 4 = 24 décimos en total.",
      ],
      regla: "Multiplica la parte entera por 10 y suma la cifra de los décimos.",
    },
  },
  MIL4: {
    skill: "MIL4",
    grado: 4,
    etapa: "primaria",
    titulo: "Números hasta millones",
    color: "orange",
    mira: {
      guia: "Para leer cantidades grandes como las visitas a un estadio, las agrupamos de tres en tres cifras: millones, miles y unidades.",
      destacado: "Cada casilla después de millones guarda tres cifras exactas.",
    },
    toca: {
      guiaInicio: "Activa los bloques de millones (3.000.000) y luego los de miles (400.000) para construir el número 3.400.000.",
      guiaLogro: "¡Perfecto! 3 millones y 400 mil forman 3400000.",
      metaTexto: "Construye 3 millones y 400 mil paso a paso.",
      manipulable: { tipo: "barra_medida", modo: "millones", tituloA: "Millones", tituloB: "Miles", valorA: 3, valorB: 400, unidad: "unidades", factor: 1000000, meta: 2 },
    },
    descubre: {
      pasos: [
        "3 millones es 3 seguido de seis ceros: 3.000.000.",
        "400 mil ocupa las tres cifras de los miles: 400.000.",
        "Juntos se escriben sin olvidar ceros intermedios: 3400000.",
      ],
      regla: "Ubica primero los millones y rellena con tres cifras el bloque de los miles y el de las unidades.",
    },
  },
  MUD4: {
    skill: "MUD4",
    grado: 4,
    etapa: "primaria",
    titulo: "Múltiplos y divisores",
    color: "pink",
    mira: {
      guia: "En una pista de carreras ponemos banderas a saltos iguales, por ejemplo cada 4 metros. Esos puntos son múltiplos de 4.",
      destacado: "Cada salto completo coloca una nueva bandera.",
    },
    toca: {
      guiaInicio: "Da saltos de 4 en 4 metros sobre la pista hasta 22 metros para descubrir cuántas banderas caben antes de pasarse.",
      guiaLogro: "¡Listo! Caben 5 banderas (4, 8, 12, 16 y 20), y la siguiente en 24 ya se pasa de 22.",
      metaTexto: "Coloca las banderas de 4 en 4 hasta 22 metros.",
      manipulable: { tipo: "fichas", modo: "saltos", etiqueta: "Saltar +4 metros", inicial: 0, meta: 5, porGrupo: 4, grupos: 22 },
    },
    descubre: {
      pasos: [
        "Los múltiplos de 4 son 4, 8, 12, 16, 20...",
        "Si divides el tope entre el salto: 22 ÷ 4 da 5 y sobran 2.",
        "El número entero 5 es la cantidad exacta de banderas.",
      ],
      regla: "Para contar múltiplos entre 1 y un tope, divide el tope entre el salto y toma solo el entero.",
    },
  },
  TRI4: {
    skill: "TRI4",
    grado: 4,
    etapa: "primaria",
    titulo: "Clasificar ángulos y triángulos",
    color: "lime",
    mira: {
      guia: "Un triángulo equilátero tiene 3 lados iguales y el isósceles tiene 2 lados iguales y 1 distinto.",
      destacado: "El perímetro suma los tres bordes exteriores.",
    },
    toca: {
      guiaInicio: "Toca los 3 lados de este triángulo isósceles (dos lados de 5 cm y base de 8 cm) para recorrer y sumar todo su perímetro.",
      guiaLogro: "¡Genial! 5 + 5 + 8 = 18 cm de perímetro total.",
      metaTexto: "Recorre los 3 lados del triángulo isósceles.",
      manipulable: { tipo: "poligono", lados: 3, contar: "perimetro", medidas: [5, 8, 5], nombreFigura: "triángulo isósceles" },
    },
    descubre: {
      pasos: [
        "Si el triángulo es equilátero, los 3 lados miden igual (3 × lado).",
        "Si es isósceles, repites dos veces el lado igual y sumas el distinto.",
        "Para este caso: 5 + 5 + 8 = 18 cm.",
      ],
      regla: "Identifica primero qué lados miden igual antes de sumarlos todos para hallar el perímetro.",
    },
  },
  BAR4: {
    skill: "BAR4",
    grado: 4,
    etapa: "primaria",
    titulo: "Gráficos de barras y líneas",
    color: "teal",
    mira: {
      guia: "Un gráfico de líneas muestra cómo cambia una medida de un día a otro, como la temperatura del salón.",
      destacado: "Cuando la línea sube, el cambio se calcula restando antes a después.",
    },
    toca: {
      guiaInicio: "Marca los puntos de temperatura desde el lunes (19°) hasta el martes (24°) para ver cuánto subió la línea.",
      guiaLogro: "¡Excelente! De 19° a 24° la temperatura subió 5 grados.",
      metaTexto: "Sube la temperatura del martes hasta 24°.",
      manipulable: {
        tipo: "barras_graf",
        modo: "lineas",
        unidadValor: 1,
        series: [
          { nombre: "Lunes", inicial: 19, meta: 19, color: "teal" },
          { nombre: "Martes", inicial: 19, meta: 24, color: "orange" },
        ],
      },
    },
    descubre: {
      pasos: [
        "Lee el valor inicial el lunes: 19°.",
        "Lee el valor final el martes: 24°.",
        "Resta el menor al mayor: 24 - 19 = 5°.",
      ],
      regla: "En un gráfico de líneas, la subida entre dos días es valor final menos valor inicial.",
    },
  },
  MOD4: {
    skill: "MOD4",
    grado: 4,
    etapa: "primaria",
    titulo: "Moda",
    color: "orange",
    mira: {
      guia: "En una encuesta escolar, el resultado que aparece más veces es la moda. No tiene por qué ser el número mayor.",
      destacado: "Busca qué nota se repite más, tachando las que ya contaste.",
    },
    toca: {
      guiaInicio: "Toca cada tarjeta de notas repetidas para agruparlas y descubrir cuál nota aparece 3 veces.",
      guiaLogro: "¡Muy bien! El 6 aparece 3 veces, así que 6 es la moda aunque haya un 9.",
      metaTexto: "Agrupa las tarjetas para encontrar el dato más repetido.",
      manipulable: {
        tipo: "fichas",
        modo: "frecuencias",
        etiqueta: "Agrupar",
        meta: 3,
        datos: [6, 9, 4, 6, 4, 6, 8],
      },
    },
    descubre: {
      pasos: [
        "El 9 sale 1 vez; el 8 sale 1 vez.",
        "El 4 sale 2 veces, pero el 6 sale 3 veces.",
        "Como 6 gana en repeticiones, la moda es 6.",
      ],
      regla: "La moda es el valor con mayor frecuencia, no el número más grande de la lista.",
    },
  },

  // ================= 5° (Primaria) =================
  DRM5: {
    skill: "DRM5",
    grado: 5,
    etapa: "primaria",
    titulo: "Restar y multiplicar decimales",
    color: "pink",
    mira: {
      guia: "Pensar un número como 2,4 en décimos (24 décimos) hace facilísimo restar litros de jugo o multiplicar pasos iguales.",
      destacado: "Convierte mentalmente a décimos y devuelve la coma al final.",
    },
    toca: {
      guiaInicio: "Toca para sumar pasos de 1,4 metros (14 décimos) 3 veces y mirar dónde cae la coma al multiplicar.",
      guiaLogro: "¡Listo! 3 pasos de 1,4 m avanzan 4,2 metros (42 décimos).",
      metaTexto: "Completa 3 pasos de 1,4 m.",
      manipulable: { tipo: "barra_medida", modo: "operar_decimal", tituloA: "Pasos dados", tituloB: "Distancia en metros", valorA: 14, valorB: 0, unidad: "m", factor: 10, meta: 3 },
    },
    descubre: {
      pasos: [
        "1,4 metros son 14 décimos de metro.",
        "Si da 3 pasos iguales: 14 × 3 = 42 décimos.",
        "42 décimos con su coma decimal son 4,2 metros.",
      ],
      regla: "Para multiplicar por un entero o restar decimales, alinea la coma y conserva los décimos.",
    },
  },
  FCA5: {
    skill: "FCA5",
    grado: 5,
    etapa: "primaria",
    titulo: "Fracción de una cantidad",
    color: "teal",
    mira: {
      guia: "Si tienes 12 galletas en una caja y quieres 3/4 de ellas, primero partes la caja en 4 grupos iguales.",
      destacado: "Divide entre el de abajo y multiplica por el de arriba.",
    },
    toca: {
      guiaInicio: "La caja de 12 galletas está dividida en 4 grupos iguales (de 3 galletas). Toca 3 grupos para tomar los 3/4.",
      guiaLogro: "¡Exacto! 3 grupos de 3 galletas dan 9 galletas en total.",
      metaTexto: "Selecciona 3 de los 4 grupos (3/4 de 12).",
      manipulable: { tipo: "fraccion_circular", modo: "conjunto", totalPartes: 4, metaPintar: 3, denominadorTexto: "cuartos", etiquetaPieza: "grupo", totalCantidad: 12 },
    },
    descubre: {
      pasos: [
        "Paso 1: divide 12 entre 4 -> cada grupo tiene 3 galletas.",
        "Paso 2: toma 3 de esos grupos -> 3 × 3 = 9.",
        "Así, 3/4 de 12 galletas son 9 galletas.",
      ],
      regla: "Fracción de una cantidad: primero divides por el denominador, luego multiplicas por el numerador.",
    },
  },
  POC5: {
    skill: "POC5",
    grado: 5,
    etapa: "primaria",
    titulo: "Introducción al porcentaje",
    color: "orange",
    mira: {
      guia: "Un porcentaje cuenta cuántas partes tomas de cada 100. Por eso 50 % es la mitad y 25 % es la cuarta parte.",
      destacado: "100 cuadritos = todo el entero (100 %).",
    },
    toca: {
      guiaInicio: "Toca para llenar bloques de 25 % en esta cuadrícula de 100 cuadritos hasta completar el 50 % (dos cuartos = la mitad).",
      guiaLogro: "¡Muy bien! Pintaste 50 de 100 cuadritos: el 50 % siempre equivale a la mitad.",
      metaTexto: "Completa el 50 % de la cuadrícula de 100.",
      manipulable: { tipo: "fraccion_circular", modo: "cuadricula100", totalPartes: 4, metaPintar: 2, denominadorTexto: "%", etiquetaPieza: "bloque de 25 %" },
    },
    descubre: {
      pasos: [
        "El 50 % es la mitad: se halla dividiendo entre 2.",
        "El 25 % es la cuarta parte: se halla dividiendo entre 4.",
        "El 10 % es la décima parte: se halla dividiendo entre 10.",
      ],
      regla: "Los porcentajes más usados son atajos de división: 50 % (÷ 2), 25 % (÷ 4) y 10 % (÷ 10).",
    },
  },
  ATP5: {
    skill: "ATP5",
    grado: 5,
    etapa: "primaria",
    titulo: "Área de triángulos y paralelogramos",
    color: "lime",
    mira: {
      guia: "Un rectángulo de 6 cm por 4 cm tiene 24 cuadritos adentro. ¿Qué pasa si trazas una diagonal de esquina a esquina?",
      destacado: "Dos triángulos iguales arman exactamente el rectángulo completo.",
    },
    toca: {
      guiaInicio: "Toca el botón para partir el rectángulo de 6 × 4 por la diagonal y descubrir cuántos cuadritos quedan en un solo triángulo.",
      guiaLogro: "¡Claro! Si el rectángulo tiene 24 cm², la mitad (un triángulo) mide 12 cm².",
      metaTexto: "Parte el rectángulo por la diagonal.",
      manipulable: { tipo: "area_malla", base: 6, altura: 4, unidad: "cm²" },
    },
    descubre: {
      pasos: [
        "El rectángulo o paralelogramo completo mide base × altura = 6 × 4 = 24 cm².",
        "Al partirlo por la diagonal quedan dos triángulos idénticos.",
        "Cada triángulo mide la mitad: 24 ÷ 2 = 12 cm².",
      ],
      regla: "Área del paralelogramo = base × altura. Área del triángulo = (base × altura) ÷ 2.",
    },
  },
  VOL5: {
    skill: "VOL5",
    grado: 5,
    etapa: "primaria",
    titulo: "Volumen contando cubos",
    color: "teal",
    mira: {
      guia: "Para llenar una caja con cubos sin contar uno por uno, primero ves cuántos cubos caben en el piso y luego cuentas cuántos pisos caben.",
      destacado: "Volumen = cubos de un piso × número de capas.",
    },
    toca: {
      guiaInicio: "Agrega capas a esta caja (base de 3 × 2 = 6 cubos por piso) hasta completar 3 pisos de altura.",
      guiaLogro: "¡Excelente! 6 cubos por capa en 3 capas dan 18 cubos en total.",
      metaTexto: "Apila 3 capas de cubos en la caja.",
      manipulable: { tipo: "cubos_3d", largo: 3, ancho: 2, metaCapas: 3 },
    },
    descubre: {
      pasos: [
        "En el primer piso caben 3 × 2 = 6 cubos.",
        "Al subir 3 pisos de alto, repites ese piso 3 veces.",
        "6 × 3 = 18 cubos caben dentro de la caja.",
      ],
      regla: "El volumen multiplica largo × ancho × alto para contar todos los pisos de una vez.",
    },
  },
  CNV5: {
    skill: "CNV5",
    grado: 5,
    etapa: "primaria",
    titulo: "Conversión de unidades",
    color: "orange",
    mira: {
      guia: "Cuando pasas de una unidad grande (como kilómetros o horas) a una pequeña (metros o minutos), necesitas muchos más pedacitos.",
      destacado: "Unidad más pequeña -> el número se vuelve más grande: multiplica.",
    },
    toca: {
      guiaInicio: "Sube los kilómetros de esta caminata hasta 3 km y mira cómo cada kilómetro suma 1.000 metros.",
      guiaLogro: "¡Perfecto! Una caminata de 3 km equivale a 3.000 metros.",
      metaTexto: "Completa 3 km para convertirlos a metros.",
      manipulable: { tipo: "barra_medida", modo: "escala", tituloA: "Caminata", tituloB: "Metros recorridos", valorA: 1, valorB: 1000, unidad: "km", factor: 1000, meta: 3 },
    },
    descubre: {
      pasos: [
        "1 km = 1.000 m, 1 L = 1.000 mL y 1 h = 60 min.",
        "Si caminas 3 km, multiplicas 3 × 1.000.",
        "El resultado son 3.000 metros.",
      ],
      regla: "De unidad grande a pequeña se multiplica por lo que vale cada unidad (1.000 o 60).",
    },
  },
  CIR5: {
    skill: "CIR5",
    grado: 5,
    etapa: "primaria",
    titulo: "Gráficos circulares",
    color: "pink",
    mira: {
      guia: "Un gráfico circular reparte un grupo completo en pedazos como una torta. Cada pedazo representa una fracción de los encuestados.",
      destacado: "Si fútbol ocupa 1/4 del círculo, representa la cuarta parte de la encuesta.",
    },
    toca: {
      guiaInicio: "Este círculo representa a 20 niños encuestados. Toca 1 porción de las 4 iguales (1/4) para ver cuántos niños son.",
      guiaLogro: "¡Bien! 1/4 de 20 niños equivale a 5 niños que prefieren fútbol.",
      metaTexto: "Marca 1/4 del gráfico circular de 20 niños.",
      manipulable: { tipo: "fraccion_circular", modo: "encuesta", totalPartes: 4, metaPintar: 1, denominadorTexto: "del círculo", etiquetaPieza: "sector", totalCantidad: 20 },
    },
    descubre: {
      pasos: [
        "El círculo completo vale el total de encuestados: 20 niños.",
        "Si está dividido en 4 partes iguales, divides 20 ÷ 4 = 5.",
        "Cada cuarta parte del círculo representa 5 niños.",
      ],
      regla: "Para leer una porción 1/d de un gráfico circular, divide el total entre d.",
    },
  },
  DAD5: {
    skill: "DAD5",
    grado: 5,
    etapa: "primaria",
    titulo: "Probabilidad con dados y monedas",
    color: "lime",
    mira: {
      guia: "Un dado común tiene 6 caras posibles: 1, 2, 3, 4, 5 y 6. Para medir qué tan probable es un resultado, comparas lo que sirve contra las 6 caras.",
      destacado: "Probabilidad = casos que sirven sobre 6 casos posibles.",
    },
    toca: {
      guiaInicio: "Toca únicamente las caras del dado que son mayores que 4 (es decir, el 5 y el 6) para contar cuántos casos sirven.",
      guiaLogro: "¡Exacto! Hay 2 caras mayores que 4 de las 6 posibles: probabilidad 2/6 (o 1/3).",
      metaTexto: "Marca las caras del dado mayores que 4.",
      manipulable: { tipo: "fraccion_circular", modo: "dado", totalPartes: 6, metaPintar: 2, denominadorTexto: "sextos", etiquetaPieza: "cara" },
    },
    descubre: {
      pasos: [
        "Casos posibles al lanzar un dado: siempre son 6.",
        "Casos favorables mayores que 4: solo el 5 y el 6 (2 casos).",
        "La probabilidad es 2/6, que simplificada da 1/3.",
      ],
      regla: "Pon los casos favorables arriba y el total de caras posibles (6) abajo.",
    },
  },
};

export function leccionPrimariaDe(skill: string): LeccionPrimaria | null {
  return Object.hasOwn(LECCIONES_PRIMARIA, skill) ? LECCIONES_PRIMARIA[skill as SkillLeccionPrimaria] : null;
}

// Permiso de vista previa de lecciones animadas: equipo docente/directivo ve cualquiera;
// un estudiante solo ve las de su grado o inferior; acudientes y otros roles no entran aquí.
export function puedeVerLeccion(roles: readonly string[], gradoEstudiante: number | null, gradoTema: number): boolean {
  if (roles.some((r) => r === "direccion" || r === "coordinacion" || r === "docente")) return true;
  if (roles.includes("estudiante") && gradoEstudiante !== null) return gradoTema <= gradoEstudiante;
  return false;
}
