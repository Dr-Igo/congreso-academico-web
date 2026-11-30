// MODAL 4.2 · ASIGNAR REVISORES (con validación de conflictos)
// Reglas: coautoría bloquea; misma institución exige casilla; de 2 a 3 revisores.

import { useState } from "react";
import { HOY, CIERRE_ETAPA, MINIMO_REVISORES, MAXIMO_REVISORES, MAX_VISIBLES, REVISORES } from "../datos.js";
import { plural, revisionesDe, tipoDeConflicto } from "../utilidades.js";
import Modal from "../componentes/Modal.jsx";
import CeldaConflicto from "./CeldaConflicto.jsx";

export default function ModalAsignar({ trabajos, revisiones, onCancelar, onConfirmar }) {
  const [busqueda, setBusqueda] = useState("");
  const [elegidos, setElegidos] = useState([]);
  const [permitirInstitucion, setPermitirInstitucion] = useState(false);
  const [fechaLimite, setFechaLimite] = useState(CIERRE_ETAPA);

  const enLote = trabajos.length > 1;

  // Analiza a cada revisor contra todos los trabajos seleccionados
  const candidatos = REVISORES.map((revisor) => {
    const comoCoautor = [];
    const comoInstitucion = [];
    const yaAsignado = [];
    trabajos.forEach((trabajo) => {
      if (revisionesDe(revisiones, trabajo.id).filter((r) => r.revisorId === revisor.id).length > 0) {
        yaAsignado.push(trabajo.codigo);
      }
      const conflicto = tipoDeConflicto(revisor, trabajo);
      if (conflicto === "coautor") {
        comoCoautor.push(trabajo.codigo);
      }
      if (conflicto === "institucion") {
        comoInstitucion.push(trabajo.codigo);
      }
    });
    const coincideLinea = trabajos.filter((t) => revisor.lineas.includes(t.eje)).length > 0;
    return {
      ...revisor,
      comoCoautor,
      comoInstitucion,
      yaAsignado,
      coincideLinea,
      carga: revisiones.filter((r) => r.revisorId === revisor.id).length,
      bloqueado: comoCoautor.length > 0 || yaAsignado.length > 0,
    };
  });

  // Primero los de líneas afines al eje; luego el resto
  const ordenados = [...candidatos.filter((c) => c.coincideLinea), ...candidatos.filter((c) => !c.coincideLinea)];

  const texto = busqueda.trim().toLowerCase();
  const coincidentes = ordenados.filter((c) => {
    const textoCandidato = `${c.nombre} ${c.institucion} ${c.lineas.join(" ")}`.toLowerCase();
    return texto === "" || textoCandidato.includes(texto);
  });

  // Como en el mockup, el modal muestra solo 4 revisores: primero un coautor y uno de la
  // misma institución (para que el conflicto se vea) y luego los más afines. El buscador
  // permite llegar a los demás.
  const conCoautor = coincidentes.filter((c) => c.comoCoautor.length > 0).slice(0, 1);
  const conInstitucion = coincidentes.filter((c) => !c.bloqueado && c.comoInstitucion.length > 0).slice(0, 1);
  const sinConflicto = coincidentes.filter((c) => c.comoCoautor.length === 0 && c.comoInstitucion.length === 0);
  const elegidosVisibles = coincidentes.filter((c) => elegidos.includes(c.id));
  const bloqueVisible = [...conCoautor, ...conInstitucion, ...elegidosVisibles, ...sinConflicto].filter(
    (c, i, lista) => lista.indexOf(c) === i
  );
  const visibles = coincidentes.filter((c) => bloqueVisible.slice(0, MAX_VISIBLES).includes(c));

  const cantidadCoautores = candidatos.filter((c) => c.comoCoautor.length > 0).length;
  const cantidadInstitucion = candidatos.filter((c) => !c.bloqueado && c.comoInstitucion.length > 0).length;
  const hayConflictos = cantidadCoautores > 0 || cantidadInstitucion > 0;

  // ¿Se puede marcar este revisor?
  function estaDeshabilitado(candidato) {
    if (candidato.bloqueado) return true; // coautoría (o ya asignado): bloqueante
    if (candidato.comoInstitucion.length > 0 && !permitirInstitucion) return true; // falta la casilla del comité
    if (!elegidos.includes(candidato.id) && elegidos.length >= MAXIMO_REVISORES) return true;
    return false;
  }

  function alternarRevisor(candidato) {
    if (elegidos.includes(candidato.id)) {
      setElegidos(elegidos.filter((id) => id !== candidato.id));
    } else if (elegidos.length < MAXIMO_REVISORES) {
      setElegidos([...elegidos, candidato.id]);
    }
  }

  function alternarPermisoInstitucion(activo) {
    setPermitirInstitucion(activo);
    if (!activo) {
      // Al desactivar la casilla se quitan los revisores de la misma institución
      const mismaInstitucion = candidatos.filter((c) => c.comoInstitucion.length > 0).map((c) => c.id);
      setElegidos(elegidos.filter((id) => !mismaInstitucion.includes(id)));
    }
  }

  // Validación (en este orden)
  let error = "";
  const excedido = trabajos.filter((t) => revisionesDe(revisiones, t.id).length + elegidos.length > MAXIMO_REVISORES);
  if (elegidos.length < MINIMO_REVISORES) {
    error = `Seleccione al menos ${MINIMO_REVISORES} revisores sin conflicto`;
  } else if (excedido.length > 0) {
    error = `${excedido[0].codigo} superaría el máximo de ${MAXIMO_REVISORES} revisores`;
  } else if (!hayConflictos && fechaLimite === "") {
    error = "Indique la fecha límite de la revisión";
  } else if (!hayConflictos && fechaLimite < HOY) {
    error = "La fecha límite no puede ser anterior a hoy";
  }
  const puedeAsignar = error === "";
  const mostrarError = !puedeAsignar && (elegidos.length > 0 || hayConflictos);

  // Texto del aviso de conflicto
  const partesAviso = [];
  if (cantidadCoautores > 0) {
    const sujeto = cantidadCoautores === 1 ? "1 revisor es coautor" : `${cantidadCoautores} revisores son coautores`;
    partesAviso.push(`${sujeto} ${enLote ? "de alguno de los trabajos" : "del trabajo"}`);
  }
  if (cantidadInstitucion > 0) {
    let sujeto = "";
    if (cantidadCoautores > 0) {
      sujeto = cantidadInstitucion === 1 ? "otro pertenece" : `otros ${cantidadInstitucion} pertenecen`;
    } else {
      sujeto = cantidadInstitucion === 1 ? "1 revisor pertenece" : `${cantidadInstitucion} revisores pertenecen`;
    }
    partesAviso.push(`${sujeto} a la misma institución del autor de correspondencia`);
  }

  const subtitulo = enLote ? (
    <>
      <strong>{plural(trabajos.length, "trabajo seleccionado", "trabajos seleccionados")}</strong> ·{" "}
      {trabajos.map((t) => t.codigo.slice(9)).join(", ")}
    </>
  ) : (
    <>
      <strong>{trabajos[0].codigo}</strong> · {trabajos[0].titulo} · {trabajos[0].eje}
    </>
  );

  const pie = (
    <>
      <p className={mostrarError ? "modal-mensaje modal-mensaje-error" : "modal-mensaje"}>
        {puedeAsignar
          ? plural(elegidos.length, "revisor seleccionado", "revisores seleccionados")
          : mostrarError
            ? error
            : `Seleccione de ${MINIMO_REVISORES} a ${MAXIMO_REVISORES} revisores`}
      </p>
      <div className="modal-botones">
        <button type="button" className="boton boton-secundario" onClick={onCancelar}>
          Cancelar
        </button>
        <button
          type="button"
          className="boton boton-primario"
          disabled={!puedeAsignar}
          onClick={() => onConfirmar(trabajos.map((t) => t.id), elegidos, fechaLimite)}
        >
          Asignar y notificar
        </button>
      </div>
    </>
  );

  return (
    <Modal titulo="Asignar revisores" subtitulo={subtitulo} onCerrar={onCancelar} pie={pie}>
      {hayConflictos && (
        <div className="alerta-conflicto" role="alert">
          <strong>Conflicto detectado:</strong> {partesAviso.join(" y ")}.
          {cantidadCoautores > 0 && " No es posible asignar a un coautor."}
        </div>
      )}

      <div className="fila-busqueda">
        <input
          type="search"
          className="control"
          aria-label="Buscar revisor"
          placeholder="Buscar revisor por nombre, institución o línea de interés…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <span className="regla">
          Mínimo {MINIMO_REVISORES} · máximo {MAXIMO_REVISORES} revisores
        </span>
      </div>

      <table className="tabla">
        <thead>
          <tr>
            <th className="col-casilla"></th>
            <th>REVISOR</th>
            <th>LÍNEAS DE INTERÉS</th>
            <th>CARGA ACTUAL</th>
            <th>CONFLICTO DETECTADO</th>
          </tr>
        </thead>
        <tbody>
          {visibles.map((candidato) => {
            const marcado = elegidos.includes(candidato.id);
            let claseFila = "";
            if (marcado) {
              claseFila = "fila-seleccionada";
            } else if (candidato.comoCoautor.length > 0) {
              claseFila = "fila-coautor";
            } else if (candidato.comoInstitucion.length > 0 && !candidato.bloqueado) {
              claseFila = "fila-institucion";
            }
            return (
              <tr key={candidato.id} className={claseFila}>
                <td>
                  <input
                    type="checkbox"
                    aria-label={`Seleccionar a ${candidato.nombre}`}
                    checked={marcado}
                    disabled={estaDeshabilitado(candidato)}
                    onChange={() => alternarRevisor(candidato)}
                  />
                </td>
                <td>
                  <p className="texto-fuerte">{candidato.nombre}</p>
                  <p className="texto-apagado">{candidato.institucion}</p>
                </td>
                <td>{candidato.lineas.join(" · ")}</td>
                <td>{plural(candidato.carga, "revisión", "revisiones")}</td>
                <td>
                  <CeldaConflicto candidato={candidato} enLote={enLote} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {visibles.length === 0 && <p className="sin-resultados">Ningún revisor coincide con la búsqueda.</p>}
      {coincidentes.length > visibles.length && (
        <p className="texto-apagado">
          Mostrando {visibles.length} de {coincidentes.length} revisores · use el buscador para ver los demás
        </p>
      )}

      {cantidadInstitucion > 0 && (
        <p className="casilla-institucion">
          <label htmlFor="permitir-institucion">
            <input
              id="permitir-institucion"
              type="checkbox"
              checked={permitirInstitucion}
              onChange={(e) => alternarPermisoInstitucion(e.target.checked)}
            />{" "}
            Asignar de todos modos al revisor de la misma institución (requiere justificación del comité).
          </label>
        </p>
      )}

      {!hayConflictos && (
        <div className="campo">
          <label className="campo-etiqueta" htmlFor="fecha-limite">
            FECHA LÍMITE DE LA REVISIÓN
          </label>
          <input
            id="fecha-limite"
            type="date"
            className="control"
            value={fechaLimite}
            min={HOY}
            onChange={(e) => setFechaLimite(e.target.value)}
          />
        </div>
      )}
    </Modal>
  );
}
