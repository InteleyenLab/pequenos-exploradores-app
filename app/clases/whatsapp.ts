// wa.me sin número: la docente elige el contacto. La plataforma no guarda teléfonos ni envía nada sola.
// Va aparte porque lo usan la ficha (servidor) y el resumen editable (navegador).
export const enlaceWhatsApp = (mensaje: string) => `https://wa.me/?text=${encodeURIComponent(mensaje)}`;
