// AssignmentsPage.jsx · HU-4 Asignación de revisiones (Comité organizador)
// Componente PADRE: guarda el estado compartido y lo pasa por props a las vistas.
// El resto del código está en ./assignments (datos, utilidades, componentes, vistas y modales).
// Solo se usa lo visto en clase (React con useState, props, listas, formularios controlados; CSS externo sin Tailwind).

import { useState } from "react";
import { REVISORES, TRABAJOS_INICIALES, REVISIONES_INICIALES } from "./assignments/datos.js";
import { formatearFecha, plural, buscarPorId, revisionesDe, siguienteNumeroDeRevision } from "./assignments/utilidades.js";
import Encabezado from "./assignments/componentes/Encabezado.jsx";
import PiePagina from "./assignments/componentes/PiePagina.jsx";
import VistaTrabajos from "./assignments/vistas/VistaTrabajos.jsx";
import VistaRevisores from "./assignments/vistas/VistaRevisores.jsx";
import VistaSeguimiento from "./assignments/vistas/VistaSeguimiento.jsx";
import "./AssignmentsPage.css";

export default function AssignmentsPage() {
  const [vista, setVista] = useState("trabajos"); // "trabajos" | "revisores" | "seguimiento"
  const [trabajos, setTrabajos] = useState(TRABAJOS_INICIALES);
  const [revisiones, setRevisiones] = useState(REVISIONES_INICIALES);
  const [simularVacio, setSimularVacio] = useState(false);
  const [aviso, setAviso] = useState("");

  function mostrarAviso(mensaje) {
    setAviso(mensaje);
  }

  // Asigna los revisores elegidos a cada trabajo seleccionado
  function guardarAsignacion(trabajoIds, revisorIds, fechaLimite) {
    const nuevas = [];
    let numero = siguienteNumeroDeRevision(revisiones);
    trabajoIds.forEach((trabajoId) => {
      revisorIds.forEach((revisorId) => {
        nuevas.push({ id: `RV-${numero}`, trabajoId, revisorId, estado: "pendiente", fechaLimite });
        numero++;
      });
    });
    setRevisiones([...revisiones, ...nuevas]);
    setTrabajos(
      trabajos.map((trabajo) =>
        trabajoIds.includes(trabajo.id) && trabajo.estado === "Enviado"
          ? { ...trabajo, estado: "En revisión" }
          : trabajo
      )
    );
    mostrarAviso(
      `Revisores asignados y notificados: ${plural(revisorIds.length, "revisor", "revisores")} en ${plural(trabajoIds.length, "trabajo", "trabajos")}. Fecha límite: ${formatearFecha(fechaLimite)}.`
    );
  }

  // Reasigna una revisión a otro revisor o retira al revisor actual
  function guardarReasignacion(revisionId, accion, nuevoRevisorId, fechaLimite) {
    const revision = buscarPorId(revisiones, revisionId);
    const trabajo = buscarPorId(trabajos, revision.trabajoId);
    const anterior = buscarPorId(REVISORES, revision.revisorId);

    if (accion === "reasignar") {
      const nuevo = buscarPorId(REVISORES, nuevoRevisorId);
      setRevisiones(
        revisiones.map((r) =>
          r.id === revisionId ? { ...r, revisorId: nuevoRevisorId, fechaLimite, estado: "pendiente" } : r
        )
      );
      mostrarAviso(`${trabajo.codigo}: revisión reasignada de ${anterior.nombre} a ${nuevo.nombre}.`);
    } else {
      const restantes = revisiones.filter((r) => r.id !== revisionId);
      setRevisiones(restantes);
      if (trabajo.estado === "En revisión" && revisionesDe(restantes, trabajo.id).length === 0) {
        setTrabajos(trabajos.map((t) => (t.id === trabajo.id ? { ...t, estado: "Enviado" } : t)));
      }
      mostrarAviso(`${trabajo.codigo}: se retiró a ${anterior.nombre}. El motivo quedó registrado.`);
    }
  }

  const estadoEdicion = vista === "trabajos" && simularVacio ? "Recepción abierta" : "En revisión";

  return (
    <div className="pagina">
      <Encabezado vista={vista} onCambiarVista={setVista} estadoEdicion={estadoEdicion} />

      <main className="principal">
        <div className="contenedor">
          {vista === "trabajos" && (
            <VistaTrabajos
              trabajos={simularVacio ? [] : trabajos}
              revisiones={revisiones}
              onGuardarAsignacion={guardarAsignacion}
            />
          )}
          {vista === "revisores" && <VistaRevisores revisiones={revisiones} />}
          {vista === "seguimiento" && (
            <VistaSeguimiento
              trabajos={trabajos}
              revisiones={revisiones}
              onGuardarReasignacion={guardarReasignacion}
              onAviso={mostrarAviso}
            />
          )}

          {vista === "trabajos" && (
            <p className="demo">
              <label htmlFor="simular-vacio">
                <input
                  id="simular-vacio"
                  type="checkbox"
                  checked={simularVacio}
                  onChange={(e) => setSimularVacio(e.target.checked)}
                />{" "}
                Demo: simular estado vacío (sin trabajos enviados)
              </label>
            </p>
          )}
        </div>
      </main>

      <PiePagina />

      {aviso !== "" && (
        <div className="aviso" role="status">
          <p>{aviso}</p>
          <button type="button" className="aviso-cerrar" aria-label="Cerrar aviso" onClick={() => setAviso("")}>
            ×
          </button>
        </div>
      )}
    </div>
  );
}
