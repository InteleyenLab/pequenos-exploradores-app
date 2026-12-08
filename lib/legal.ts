// Textos legales: una sola fuente para las páginas de la web y para el documento del abogado.
// BORRADOR hasta que un abogado lo apruebe. Lo que va entre [corchetes] lo completa la escuela.
import { reglaPara } from "./clases.ts";
import { CORREO, FACEBOOK, NOMBRE } from "./publico.ts";
import { CLASES_MIN, PLANES, incluyeDe, pesos, precioDe, type Plan } from "./reglas.ts";
import { NUMERO_WHATSAPP } from "./whatsapp.ts";

export const VERSION_LEGAL = "Borrador 2 · diciembre de 2026";

// Un texto es un párrafo; una lista de textos, viñetas
export type Bloque = string | string[];
export type Documento = { ruta: string; titulo: string; secciones: [string, Bloque[]][] };

const RESPONSABLE = "[Nombre completo de la persona natural responsable], identificada con [tipo y número de documento / RUT], con domicilio en [ciudad y dirección para notificaciones]";
const CONTACTO = `${CORREO}, WhatsApp +${NUMERO_WHATSAPP}`;

const planes = (Object.keys(PLANES) as Plan[]).map(
  (p) => `${p}: ${PLANES[p].conDocente ? "desde " : ""}${pesos(precioDe(p))} COP al mes. Incluye ${incluyeDe(p, CLASES_MIN)}.` +
    (PLANES[p].extra ? ` Cada clase adicional: ${pesos(PLANES[p].extra)} COP.` : ""),
);

export const TERMINOS: Documento = {
  ruta: "/terminos",
  titulo: "Términos y condiciones",
  secciones: [
    ["1. Quiénes somos", [
      `${NOMBRE} (en adelante, la Escuela) es un servicio de refuerzo escolar ofrecido por ${RESPONSABLE}. Contacto: ${CONTACTO}. Facebook: ${FACEBOOK}.`,
    ]],
    ["2. Qué ofrecemos", [
      "Refuerzo escolar de primaria y bachillerato: una plataforma de práctica y, según el plan, clases individuales virtuales o en casa. La práctica en la plataforma es de matemáticas; las clases pueden incluir también lengua y biología.",
      "El servicio es de apoyo. No reemplaza al colegio, no otorga títulos ni certificados oficiales y no garantiza una nota determinada.",
    ]],
    ["3. Quién puede contratar y usar", [
      "El contrato lo celebra una persona mayor de edad que sea madre, padre o representante legal del estudiante (el acudiente).",
      "Las niñas, niños y adolescentes usan la plataforma únicamente con la autorización y bajo la responsabilidad de su acudiente.",
    ]],
    ["4. Cuentas", [
      "Cada cuenta es personal. El usuario y la clave no se comparten fuera de la familia.",
      "El acudiente debe dar datos verdaderos y avisarnos si cree que alguien más usó la cuenta.",
      "Podemos suspender una cuenta usada para dañar la plataforma, acceder a datos ajenos o maltratar a otras personas.",
    ]],
    ["5. Planes y precios", [
      planes,
      "Los precios incluyen [IVA o indicar que no se cobra IVA, según confirme el contador]. Un cambio de precio se avisa con al menos [30] días y no afecta un mes ya pagado.",
    ]],
    ["6. Pagos", [
      "El plan se paga por mes anticipado, mediante Wompi u otro medio que la Escuela informe. La Escuela no recibe ni guarda los datos de la tarjeta; los procesa la pasarela de pagos.",
      "El acceso del mes se activa cuando el pago queda confirmado. No hay renovación ni cobro automático. [Confirmar: sin cláusula de permanencia].",
    ]],
    ["7. Clases, cambios y reposiciones", [
      reglaPara("Guía Virtual"),
      "En las clases en casa debe estar presente un adulto responsable durante toda la clase.",
      "Las clases no usadas dentro del plazo no se acumulan ni se devuelven en dinero, salvo lo que ordene la ley.",
    ]],
    ["8. Clases virtuales", [
      "Se realizan por videollamada (por ejemplo, Zoom), que tiene sus propios términos. El estudiante debe estar en un espacio seguro, con un adulto pendiente.",
      "Las clases no se graban. Si alguna vez se necesitara grabar, pediremos antes una autorización aparte y por escrito.",
    ]],
    ["9. Retracto, reversión y devoluciones", [
      "Cuando la compra se hace a distancia, el acudiente puede retractarse dentro de los cinco (5) días hábiles siguientes, conforme al artículo 47 de la Ley 1480 de 2011. El retracto no procede respecto del servicio cuya prestación ya haya comenzado con su acuerdo.",
      "En pagos electrónicos puede solicitar la reversión del pago en los casos del artículo 51 de la Ley 1480 de 2011 (fraude, operación no solicitada, servicio no prestado o no conforme).",
      "Si la Escuela no puede prestar el servicio pagado, repone las clases o devuelve el dinero de lo no prestado, a elección del acudiente.",
    ]],
    ["10. Inteligencia artificial", [
      "La plataforma ofrece un asistente automático que da pistas y explicaciones de matemáticas. Es un programa, no una persona; puede equivocarse y no califica ni decide el avance del estudiante. La docente es la referencia.",
    ]],
    ["11. Propiedad intelectual", [
      "La marca, el logo, los textos, los ejercicios y el programa pertenecen a la Escuela o se usan con permiso. Se pueden usar para el estudio personal del estudiante, no copiar ni vender.",
    ]],
    ["12. Disponibilidad y responsabilidad", [
      "Procuramos que la plataforma esté disponible, pero puede haber interrupciones por mantenimiento o por fallas de internet o de proveedores. Respondemos en los términos que exige la ley colombiana; nada de este texto limita los derechos del consumidor.",
    ]],
    ["13. Peticiones, quejas y reclamos", [
      `Escríbenos a ${CONTACTO}. Respondemos en máximo quince (15) días hábiles. Como consumidor puedes acudir a la Superintendencia de Industria y Comercio (www.sic.gov.co).`,
    ]],
    ["14. Cambios y ley aplicable", [
      "Si cambiamos estos términos avisaremos antes de que rijan. Se aplica la ley de la República de Colombia.",
    ]],
  ],
};

export const PRIVACIDAD: Documento = {
  ruta: "/privacidad",
  titulo: "Política de privacidad y tratamiento de datos personales",
  secciones: [
    ["1. Responsable del tratamiento", [
      `${RESPONSABLE}, que presta el servicio ${NOMBRE}. Canal para ejercer derechos: ${CONTACTO}.`,
      "Esta política desarrolla la Ley 1581 de 2012 y sus normas reglamentarias (Decreto 1377 de 2013, compilado en el Decreto 1074 de 2015).",
    ]],
    ["2. Qué datos tratamos", [
      [
        "Del estudiante: apodo, grado, plan, color elegido, respuestas del diagnóstico y de las prácticas, avance, estrellas y rachas.",
        "De las clases: fecha, hora, tema, asistencia, enlace de videollamada, notas de la docente y mensajes para la familia. Si una clase se cancela por salud solo se marca el motivo, sin detalles.",
        "Del acudiente: nombre, usuario, teléfono o correo de contacto, autorización dada y meses pagados.",
        "Del equipo de la Escuela: nombre, usuario y rol.",
        "De la conexión: dirección IP, tipo de navegador, fecha de ingreso y registro de acciones administrativas.",
      ],
      "No pedimos datos sensibles (salud, creencias, origen étnico, biometría) ni guardamos datos de tarjetas. Las claves se guardan cifradas.",
    ]],
    ["3. Para qué los usamos", [
      [
        "Prestar el refuerzo: diagnosticar, asignar práctica, planear y dar las clases.",
        "Mostrar el avance al acudiente y a la docente.",
        "Administrar inscripciones, pagos y reposiciones.",
        "Enviar avisos del servicio.",
        "Proteger las cuentas y cumplir obligaciones legales y contables.",
      ],
      "No vendemos los datos ni hacemos publicidad dirigida con ellos.",
    ]],
    ["4. Niñas, niños y adolescentes", [
      "Su tratamiento respeta su interés superior y sus derechos fundamentales (artículo 7 de la Ley 1581 de 2012). Solo se hace con autorización del acudiente, después de escuchar la opinión del menor según su madurez.",
      "Ningún estudiante ve datos de otros ni se publican clasificaciones entre ellos.",
    ]],
    ["5. Autorización", [
      "Pedimos autorización previa, expresa e informada y guardamos la prueba (quién, cuándo y qué versión del texto aceptó). Puede retirarse en cualquier momento desde la plataforma o escribiéndonos; entonces se detienen las prácticas y las clases.",
    ]],
    ["6. Quiénes reciben datos (encargados y transferencia internacional)", [
      [
        "Neon (base de datos), con servidores en Estados Unidos.",
        "Hostinger (alojamiento de la página).",
        "DeepSeek (asistente de inteligencia artificial), con servidores en China: recibe solo el ejercicio de matemáticas, la respuesta numérica, el grado y nombres de temas. No recibe nombre, usuario ni datos que identifiquen al estudiante.",
        "Zoom (videollamadas), cuando la clase es virtual.",
        "Wompi (pagos), que trata los datos del pagador bajo su propia política.",
        "WhatsApp y correo, cuando la familia nos escribe por esos medios.",
      ],
    ]],
    ["7. Tus derechos", [
      "Como titular o acudiente puedes: conocer, actualizar y rectificar los datos; pedir prueba de la autorización; saber cómo se han usado; revocar la autorización o pedir la supresión; acceder gratis a tus datos y presentar quejas ante la Superintendencia de Industria y Comercio.",
    ]],
    ["8. Cómo ejercerlos", [
      `Escribe a ${CONTACTO} con tu nombre, el del estudiante, lo que pides y cómo responderte.`,
      [
        "Consultas: respuesta en máximo diez (10) días hábiles, prorrogables cinco (5) más avisando el motivo.",
        "Reclamos (corrección, actualización o supresión): máximo quince (15) días hábiles, prorrogables ocho (8) más.",
      ],
    ]],
    ["9. Seguridad y conservación", [
      "Usamos conexión cifrada, claves cifradas, permisos por rol y registro de acciones. Conservamos los datos mientras el estudiante esté inscrito y hasta [12] meses después, o hasta que pidas borrarlos, salvo lo que la ley obligue a conservar. Al borrar queda solo una constancia interna sin nombres.",
      "Si ocurre un incidente de seguridad, lo reportaremos a la autoridad y avisaremos a los afectados según la ley.",
    ]],
    ["10. Vigencia", [
      "Rige desde [fecha de publicación]. Los cambios importantes se avisan antes y, cuando corresponda, se pide de nuevo la autorización.",
    ]],
  ],
};

export const DATOS_MENORES: Documento = {
  ruta: "/datos-menores",
  titulo: "Autorización del acudiente para tratar datos de un menor",
  secciones: [
    ["Quién autoriza", [
      "Yo, [nombre del acudiente], identificado con [documento], madre / padre / representante legal de [nombre del estudiante], de [edad] años, declaro que he leído la Política de privacidad y que tengo la facultad de dar esta autorización.",
    ]],
    ["A quién y para qué", [
      `Autorizo a ${RESPONSABLE} (${NOMBRE}) para recoger, guardar, usar y borrar los datos del estudiante y los míos, con el fin de diagnosticar, dar práctica y clases de refuerzo, mostrar el avance, administrar el plan y comunicarse conmigo.`,
    ]],
    ["Lo que entiendo", [
      [
        "Se guardan apodo, grado, respuestas, avance, asistencia y notas de clase.",
        "La información se almacena en servidores fuera de Colombia (Estados Unidos).",
        "El asistente de inteligencia artificial envía a un proveedor en China solo el ejercicio, la respuesta numérica, el grado y el tema, sin datos que identifiquen a mi hijo o hija.",
        "Responder preguntas sobre datos de niñas, niños y adolescentes es facultativo.",
        "Puedo consultar, corregir, pedir que se borren los datos o retirar esta autorización en cualquier momento.",
      ],
      "Declaro que le expliqué al estudiante, según su edad, qué se va a hacer con sus datos y que tuve en cuenta su opinión.",
    ]],
    ["Autorizaciones (marcar cada una)", [
      [
        "☐ Autorizo el tratamiento de datos para el servicio de refuerzo (necesaria para inscribirse).",
        "☐ Autorizo el uso del asistente de inteligencia artificial y el envío internacional descrito (opcional).",
        "☐ Autorizo usar fotos o videos del estudiante en las redes de la Escuela (opcional).",
        "☐ Autorizo recibir mensajes informativos de la Escuela además de los del servicio (opcional).",
      ],
    ]],
    ["Firma", ["Nombre: ______________________   Documento: ______________   Firma: ______________   Fecha: ______________"]],
  ],
};

export const COOKIES: Documento = {
  ruta: "/cookies",
  titulo: "Política de cookies",
  secciones: [
    ["Qué son", ["Son pequeños datos que el navegador guarda para que una página recuerde algo entre una visita y otra."]],
    ["Cuáles usamos", [
      [
        "Cookie de sesión (necesaria): mantiene abierta la cuenta después de entrar. Dura hasta 7 días o hasta que sales.",
        "Almacenamiento del navegador (necesario para tus preferencias): recuerda si apagaste el sonido y el último nivel celebrado. No sale de tu equipo.",
      ],
      "No usamos cookies de publicidad, de seguimiento ni de medición. Por eso no mostramos una ventana de consentimiento.",
    ]],
    ["Servicios de terceros", [
      "Si pagas con Wompi o entras a una videollamada de Zoom, esos servicios pueden usar sus propias cookies, según sus políticas. Los enlaces a WhatsApp y Facebook solo cargan esos servicios cuando los tocas.",
    ]],
    ["Cómo borrarlas", ["Desde la configuración de tu navegador. Si borras la cookie de sesión tendrás que entrar de nuevo."]],
    ["Contacto", [CONTACTO]],
  ],
};

export const DOCUMENTOS = [TERMINOS, PRIVACIDAD, DATOS_MENORES, COOKIES];

// Para el abogado y el contador; no se publica
export const PREGUNTAS_ABOGADO: string[] = [
  "Cobramos como persona natural: ¿qué identificación y dirección deben publicarse? ¿Hace falta registro mercantil?",
  "¿La autorización en la plataforma (casilla y registro de fecha) basta como prueba, o conviene además documento firmado?",
  "El asistente de IA envía datos anónimos a DeepSeek (China). ¿Es una transferencia o transmisión permitida? ¿Qué debe decir la autorización? ¿Puede ofrecerse a menores de todas las edades?",
  "Si la familia no autoriza la IA, ¿basta con desactivarla para ese estudiante?",
  "Retracto y reversión del pago en un plan mensual de clases: ¿la redacción es correcta?",
  "¿Las reglas de cancelación y reposición son válidas frente al Estatuto del Consumidor?",
  "Clases en casa y virtuales con menores: ¿qué protocolo de protección debe exigirse a las docentes (antecedentes, consulta de inhabilidades, presencia de un adulto)?",
  "¿Estamos obligados a registrar las bases de datos ante la SIC (RNBD)?",
  "¿Cuánto tiempo deben conservarse los datos y los soportes de pago?",
  "Contador: IVA de estos servicios, facturación electrónica y retenciones de la pasarela para persona natural.",
];
