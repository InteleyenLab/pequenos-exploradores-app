export type SlugArticulo = "pausas-activas" | "sueno-y-memoria" | "pantallas-y-enfoque";

export type SeccionArticulo = {
  subtitulo: string;
  parrafos: string[];
  lista?: string[];
};

export type ArticuloBlog = {
  slug: SlugArticulo;
  titulo: string;
  subtitulo: string;
  tema: "Pausas" | "Sueño" | "Pantallas";
  lectura: string;
  icono: string;
  color: "teal" | "pink" | "orange";
  resumen: string;
  introduccion: string;
  secciones: SeccionArticulo[];
  ideaClave: string;
  enlaceUtil?: { href: string; etiqueta: string };
};

export const BORRADOR_BLOG = false;

export const AVISO_BORRADOR = "Borrador pendiente de revisión de la directora.";

export const AVISO_NO_MEDICO =
  "Esta guía comparte hábitos generales de estudio. No reemplaza la orientación de un médico, pediatra ni especialista en salud.";

export const ARTICULOS_BLOG: ArticuloBlog[] = [
  {
    slug: "pausas-activas",
    titulo: "Pausas cortas para aprender mejor sin agotarse",
    subtitulo: "Estudiar por bloques breves ayuda a mantener la atención sin cansar la vista ni la mente.",
    tema: "Pausas",
    lectura: "3 min",
    icono: "⏱️",
    color: "teal",
    resumen: "Cómo alternar bloques cortos de práctica con descansos de cinco minutos lejos de la pantalla.",
    introduccion:
      "Sentarse frente al cuaderno o al celular durante una hora seguida suele dar sensación de cansancio y hace que los últimos ejercicios cuesten el doble. Dividir la tarde en bloques cortos con pausas reales suele funcionar mejor.",
    secciones: [
      {
        subtitulo: "Bloques breves con un objetivo claro",
        parrafos: [
          "En primaria y primeros grados de bachillerato, un bloque de 15 a 25 minutos con una meta concreta —por ejemplo, repasar una tabla o resolver cuatro problemas— alcanza para avanzar sin saturarse.",
          "Antes de empezar, conviene tener listos el cuaderno, el lápiz y un vaso de agua para no interrumpir el bloque buscando materiales.",
        ],
      },
      {
        subtitulo: "Descansar de verdad durante 5 minutos",
        parrafos: [
          "Cuando termine el bloque, vale la pena levantarse de la silla y evitar quedarse viendo mensajes o videos en el mismo lugar. Cambiar de actividad ayuda a volver con más calma:",
        ],
        lista: [
          "Ponte de pie, estira los brazos hacia arriba y da unos pasos por la casa.",
          "Mira por la ventana hacia un punto lejano unos segundos para descansar la vista.",
          "Toma agua o come una fruta sencilla antes de volver a sentarte.",
        ],
      },
      {
        subtitulo: "Volver al estudio sin afán",
        parrafos: [
          "Si en la segunda ronda cuesta retomar, empieza por el ejercicio más sencillo o relee en voz alta lo que ya entendiste. Un buen ritmo se construye con constancia, no forzando horas largas en un solo día.",
        ],
      },
    ],
    ideaClave: "Dos bloques de 20 minutos bien descansados rinden más que una hora larga sin pausa.",
    enlaceUtil: {
      href: "/aprende/herramientas/cronometro",
      etiqueta: "Usar el cronómetro de estudio",
    },
  },
  {
    slug: "sueno-y-memoria",
    titulo: "Dormir bien también hace parte de estudiar",
    subtitulo: "Repasar en días distintos y descansar a tiempo ayuda a recordar mejor lo aprendido.",
    tema: "Sueño",
    lectura: "3 min",
    icono: "🌙",
    color: "pink",
    resumen: "Por qué organizar el repaso durante la semana y guardar los cuadernos a tiempo rinde más que trasnochar.",
    introduccion:
      "Muchas veces se piensa que estudiar más es quedarse despierto hasta tarde repasando la noche anterior a una evaluación. Sin embargo, llegar cansado al día siguiente suele volver más lentas la lectura y las operaciones.",
    secciones: [
      {
        subtitulo: "Repartir el repaso en varios días",
        parrafos: [
          "Practicar diez o quince minutos en dos o tres tardes distintas deja recuerdos más firmes que intentar memorizar todo de golpe en una sola noche.",
          "Cuando un tema nuevo cuesta trabajo, dormir después de haberlo practicado con calma suele hacer que al otro día se sienta más familiar.",
        ],
      },
      {
        subtitulo: "Cerrar tareas antes de la noche",
        parrafos: [
          "Dejar el morral y los cuadernos listos antes de cenar evita carreras de última hora y permite bajar el ritmo poco a poco antes de acostarse:",
        ],
        lista: [
          "Procura terminar las tareas escolares con tiempo antes de ir a la cama.",
          "Deja las mochilas, guías y lápices ordenados para el día siguiente.",
          "Cambia el repaso tardío por una conversación tranquila o una lectura ligera en papel.",
        ],
      },
      {
        subtitulo: "Cada familia organiza su rutina",
        parrafos: [
          "Estas son sugerencias cotidianas de organización escolar. Si notas cansancio constante o dificultades frecuentes para descansar, lo indicado es consultarlo directamente con un profesional de salud.",
        ],
      },
    ],
    ideaClave: "Planear repasos cortos durante la semana protege las horas de descanso antes de clase.",
  },
  {
    slug: "pantallas-y-enfoque",
    titulo: "Cómo usar el celular para estudiar sin distraerse",
    subtitulo: "Acuerdos sencillos en casa para que la pantalla apoye la práctica en lugar de interrumpirla.",
    tema: "Pantallas",
    lectura: "3 min",
    icono: "📱",
    color: "orange",
    resumen: "Pasos prácticos para silenciar avisos, alternar la pantalla con papel y cuidar la postura al estudiar.",
    introduccion:
      "El celular o la tableta sirven para practicar fracciones, medir el tiempo o entrar a clase, pero también concentran mensajes y juegos que cortan la concentración cada pocos segundos.",
    secciones: [
      {
        subtitulo: "Preparar la pantalla antes de empezar",
        parrafos: [
          "Cada interrupción obliga a volver a leer el problema desde cero. Antes de abrir una lección o herramienta de estudio, ayuda preparar el dispositivo para ese rato:",
        ],
        lista: [
          "Activa el modo sin notificaciones o pon el teléfono en silencio mientras dure el bloque.",
          "Deja abierta únicamente la página o actividad que vas a usar.",
          "Apoya el equipo sobre la mesa o un soporte para no forzar el cuello mirando hacia abajo.",
        ],
      },
      {
        subtitulo: "Alternar pantalla con papel y lápiz",
        parrafos: [
          "Aunque la actividad sea interactiva, tener una hoja al lado para rayar, hacer sumas o dibujar barras ayuda a pensar con calma y reduce el tiempo mirando la pantalla sin pausa.",
        ],
      },
      {
        subtitulo: "Acuerdos claros en familia",
        parrafos: [
          "Definir en casa a qué hora se usa el celular para estudiar y en qué lugar se guarda al terminar evita discusiones diarias y ayuda a cerrar la jornada con tranquilidad.",
        ],
      },
    ],
    ideaClave: "Cuando la pantalla tiene un propósito y un horario claros, estudiar se vuelve más tranquilo.",
  },
];

export function articuloPorSlug(slug: string): ArticuloBlog | undefined {
  return ARTICULOS_BLOG.find((a) => a.slug === slug);
}
