// Las tarjetas de los planes, iguales en el inicio y en /planes.
import { pesos, precioDe } from "../../lib/reglas.ts";
import { mensajePlan, urlWhatsApp } from "../../lib/whatsapp.ts";
import { PlanConClases } from "./plan-con-clases.tsx";

export function TarjetasPlanes() {
  return (
    <div className="plan-grid">
      <article className="plan">
        <p className="tag">Para practicar</p>
        <h3>Plan Explorador</h3>
        <h4>Incluye</h4>
        <ul>
          <li>La plataforma de práctica de matemáticas, de 1° a 11°.</li>
          <li>Diagnóstico para saber por dónde empezar.</li>
          <li>Lecciones interactivas con retos, estrellas y logros.</li>
          <li>La familia ve el avance.</li>
          <li>No incluye docente.</li>
        </ul>
        <p className="price">Precio de lanzamiento al mes<strong>{pesos(precioDe("Explorador"))} COP</strong></p>
        <a className="btn btn-pay" href={urlWhatsApp(mensajePlan("Explorador"))} target="_blank" rel="noopener noreferrer">Quiero este plan</a>
      </article>

      <article className="plan">
        <p className="tag">Para 2 hijos</p>
        <h3>Explorador en Familia</h3>
        <h4>Aprender acompañados</h4>
        <ul>
          <li>Todo lo del plan Explorador para 2 hijos.</li>
          <li>Un solo pago al mes.</li>
          <li><strong>Un adulto de la familia debe acompañarlos.</strong></li>
          <li>No incluye docente.</li>
        </ul>
        <p className="price">Precio de lanzamiento al mes<strong>{pesos(precioDe("Explorador en Familia"))} COP</strong></p>
        <a className="btn btn-pay" href={urlWhatsApp(mensajePlan("Explorador en Familia"))} target="_blank" rel="noopener noreferrer">Quiero este plan</a>
      </article>

      <article className="plan popular">
        <p className="tag">Más elegido ★</p>
        <h3>Guía Virtual</h3>
        <h4>Clases virtuales</h4>
        <ul>
          <li>Todo lo del plan Explorador.</li>
          <li>Clases de una hora, uno a uno, por videollamada.</li>
          <li>Docente que acompaña al estudiante.</li>
          <li>Mensajes de la docente para la familia.</li>
        </ul>
        <PlanConClases plan="Guía Virtual" />
      </article>

      <article className="plan">
        <p className="tag">En tu casa</p>
        <h3>Guía en Casa</h3>
        <h4>Clases presenciales</h4>
        <ul>
          <li>Todo lo del plan Explorador.</li>
          <li>El docente va a la casa y enseña usando la plataforma.</li>
          <li>Mensajes de la docente para la familia.</li>
          <li>Un adulto debe estar en casa durante la clase.</li>
          <li>Confirmamos la cobertura de tu zona antes de que pagues.</li>
        </ul>
        <PlanConClases plan="Guía en Casa" />
      </article>

      <article className="plan">
        <p className="tag">Instituciones</p>
        <h3>Colegios</h3>
        <h4>Para colegios e instituciones</h4>
        <ul>
          <li>El precio depende del número de usuarios.</li>
          <li>Acordamos juntos lo que necesita la institución.</li>
        </ul>
        <p className="price">Precio<strong>A convenir</strong></p>
        <a className="btn btn-pay" href={urlWhatsApp("Hola, represento a un colegio o institución y quiero conocer el plan.")} target="_blank" rel="noopener noreferrer">Hablemos</a>
      </article>
    </div>
  );
}
