// Celda "Conflicto detectado" de la tabla del modal de asignar.

import { etiquetaCoautor } from "../utilidades.js";

export default function CeldaConflicto({ candidato, enLote }) {
  // En lote se indica a qué trabajos aplica el conflicto
  function detalle(codigos) {
    if (!enLote) return null;
    return <span className="conflicto-detalle">{codigos.map((c) => c.slice(9)).join(", ")}</span>;
  }

  if (candidato.comoCoautor.length > 0) {
    return (
      <span className="conflicto-coautor">
        {etiquetaCoautor(candidato)}
        {detalle(candidato.comoCoautor)}
      </span>
    );
  }
  if (candidato.yaAsignado.length > 0) {
    return (
      <span className="conflicto-asignado">
        Ya asignado
        {detalle(candidato.yaAsignado)}
      </span>
    );
  }
  if (candidato.comoInstitucion.length > 0) {
    return (
      <span className="conflicto-institucion">
        Misma institución
        {detalle(candidato.comoInstitucion)}
      </span>
    );
  }
  return <span className="conflicto-ninguno">Sin conflicto</span>;
}
