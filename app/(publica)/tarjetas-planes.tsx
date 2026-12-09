// Las tarjetas de los planes de /planes.
import { PlanConClases } from "./plan-con-clases.tsx";
import { PlanExplorador } from "./plan-explorador.tsx";

export function TarjetasPlanes() {
  return (
    <div className="plan-grid">
      <PlanExplorador />

      <article className="plan popular">
        <p className="tag">Más elegido</p>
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
    </div>
  );
}
