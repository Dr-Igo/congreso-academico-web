// MODAL · REASIGNAR O RETIRAR REVISOR (el motivo es obligatorio).

import { useState } from "react";
import { HOY, CIERRE_ETAPA, MINIMO_REVISORES, REVISORES } from "../datos.js";
import { formatearFecha, plural, buscarPorId, revisionesDe, tipoDeConflicto } from "../utilidades.js";
import Modal from "../componentes/Modal.jsx";

export default function ModalReasignar({ revision, trabajo, revisiones, onCancelar, onConfirmar }) {
  const [accion, setAccion] = useState("reasignar"); // "reasignar" | "retirar"
  const [nuevoRevisorId, setNuevoRevisorId] = useState("");
  const [fechaLimite, setFechaLimite] = useState(CIERRE_ETAPA);
  const [motivo, setMotivo] = useState("");

  const actual = buscarPorId(REVISORES, revision.revisorId);

  // Candidatos: los que aún no están en este trabajo
  const asignadosAlTrabajo = revisionesDe(revisiones, trabajo.id).map((r) => r.revisorId);
  const candidatos = REVISORES.filter((r) => !asignadosAlTrabajo.includes(r.id));

  const quedarian = revisionesDe(revisiones, trabajo.id).length - 1;

  let error = "";
  if (accion === "reasignar" && nuevoRevisorId === "") {
    error = "Elija al nuevo revisor";
  } else if (accion === "reasignar" && (fechaLimite === "" || fechaLimite < HOY)) {
    error = "Indique una fecha límite válida";
  } else if (motivo.trim().length < 10) {
    error = "Registre el motivo (mínimo 10 caracteres)";
  }
  const valido = error === "";

  const pie = (
    <>
      <p className={error !== "" && motivo.length > 0 ? "modal-mensaje modal-mensaje-error" : "modal-mensaje"}>
        {valido ? "El motivo quedará registrado en el historial." : error}
      </p>
      <div className="modal-botones">
        <button type="button" className="boton boton-secundario" onClick={onCancelar}>
          Cancelar
        </button>
        <button
          type="button"
          className={accion === "retirar" ? "boton boton-peligro" : "boton boton-primario"}
          disabled={!valido}
          onClick={() => onConfirmar(revision.id, accion, nuevoRevisorId, fechaLimite)}
        >
          {accion === "reasignar" ? "Reasignar y notificar" : "Retirar revisor"}
        </button>
      </div>
    </>
  );

  return (
    <Modal
      titulo={accion === "reasignar" ? "Reasignar revisión" : "Retirar revisor"}
      subtitulo={
        <>
          <strong>{trabajo.codigo}</strong> · {trabajo.titulo}
        </>
      }
      pequeno
      onCerrar={onCancelar}
      pie={pie}
    >
      <div className="datos-revision">
        <p>
          <strong>Revisor actual:</strong> {actual.nombre}
        </p>
        <p>
          <strong>Fecha límite vigente:</strong> {formatearFecha(revision.fechaLimite)}
        </p>
      </div>

      <div className="campo opciones-radio">
        <span className="campo-etiqueta">ACCIÓN</span>
        <label htmlFor="accion-reasignar">
          <input
            id="accion-reasignar"
            type="radio"
            name="accion"
            value="reasignar"
            checked={accion === "reasignar"}
            onChange={() => setAccion("reasignar")}
          />{" "}
          Reasignar a otro revisor
        </label>
        <label htmlFor="accion-retirar">
          <input
            id="accion-retirar"
            type="radio"
            name="accion"
            value="retirar"
            checked={accion === "retirar"}
            onChange={() => setAccion("retirar")}
          />{" "}
          Solo retirar al revisor
        </label>
      </div>

      {accion === "reasignar" && (
        <>
          <div className="campo">
            <label className="campo-etiqueta" htmlFor="nuevo-revisor">
              NUEVO REVISOR
            </label>
            <select
              id="nuevo-revisor"
              className="control"
              value={nuevoRevisorId}
              onChange={(e) => setNuevoRevisorId(e.target.value)}
            >
              <option value="">Seleccione un revisor…</option>
              {candidatos.map((candidato) => {
                const conflicto = tipoDeConflicto(candidato, trabajo);
                let nota = "";
                if (conflicto === "coautor") nota = " — coautor del trabajo";
                if (conflicto === "institucion") nota = " — misma institución";
                return (
                  <option key={candidato.id} value={candidato.id} disabled={conflicto !== "ninguno"}>
                    {candidato.nombre}
                    {nota}
                  </option>
                );
              })}
            </select>
          </div>
          <div className="campo">
            <label className="campo-etiqueta" htmlFor="nueva-fecha">
              NUEVA FECHA LÍMITE
            </label>
            <input
              id="nueva-fecha"
              type="date"
              className="control"
              value={fechaLimite}
              min={HOY}
              onChange={(e) => setFechaLimite(e.target.value)}
            />
          </div>
        </>
      )}

      {accion === "retirar" && quedarian < MINIMO_REVISORES && (
        <p className="aviso-modal">
          El trabajo quedaría con {plural(quedarian, "revisor", "revisores")} y el mínimo es {MINIMO_REVISORES}. Podrá
          asignar otro desde “Trabajos recibidos”.
        </p>
      )}

      <div className="campo">
        <label className="campo-etiqueta" htmlFor="motivo">
          MOTIVO (OBLIGATORIO)
        </label>
        <textarea
          id="motivo"
          className="campo-texto"
          rows="3"
          maxLength="300"
          placeholder="Ej.: el revisor no respondió a los recordatorios y la fecha límite venció."
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
        ></textarea>
      </div>
    </Modal>
  );
}
