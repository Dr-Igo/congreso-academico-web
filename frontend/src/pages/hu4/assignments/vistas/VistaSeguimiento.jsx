// VISTA 4.4 · SEGUIMIENTO DE REVISIONES: pendientes y vencidas, con Recordar, Reasignar y Retirar.

import { useState } from "react";
import { CIERRE_ETAPA, REVISORES } from "../datos.js";
import { diasHasta, formatearFecha, plural, textoDias, buscarPorId, estaVencida, ordenarPorFecha } from "../utilidades.js";
import EncabezadoPagina from "../componentes/EncabezadoPagina.jsx";
import ModalReasignar from "../modales/ModalReasignar.jsx";

export default function VistaSeguimiento({ trabajos, revisiones, onGuardarReasignacion, onAviso }) {
  const [soloVencidas, setSoloVencidas] = useState(false);
  const [recordadas, setRecordadas] = useState([]); // ids de revisiones con recordatorio enviado
  const [revisionAReasignar, setRevisionAReasignar] = useState(null);

  // Pendientes ordenadas por fecha límite: primero las vencidas (tienen fecha menor)
  const pendientes = ordenarPorFecha(revisiones.filter((r) => r.estado === "pendiente"));
  const vencidas = pendientes.filter(estaVencida);
  const entregadas = revisiones.filter((r) => r.estado === "entregada").length;
  const enPlazo = pendientes.length - vencidas.length;
  const visibles = soloVencidas ? vencidas : pendientes;

  function recordar(revision) {
    const revisor = buscarPorId(REVISORES, revision.revisorId);
    const trabajo = buscarPorId(trabajos, revision.trabajoId);
    setRecordadas([...recordadas, revision.id]);
    onAviso(`Recordatorio enviado a ${revisor.nombre} (${trabajo.codigo}).`);
  }

  function recordarATodos() {
    if (pendientes.length === 0) {
      return;
    }
    setRecordadas(pendientes.map((r) => r.id));
    const revisoresAvisados = [];
    pendientes.forEach((r) => {
      if (!revisoresAvisados.includes(r.revisorId)) {
        revisoresAvisados.push(r.revisorId);
      }
    });
    onAviso(
      `Recordatorio enviado a ${plural(revisoresAvisados.length, "revisor", "revisores")} con ${plural(pendientes.length, "revisión pendiente", "revisiones pendientes")}.`
    );
  }

  function confirmarReasignacion(revisionId, accion, nuevoRevisorId, fechaLimite) {
    onGuardarReasignacion(revisionId, accion, nuevoRevisorId, fechaLimite);
    setRevisionAReasignar(null);
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Seguimiento de revisiones"
        subtitulo={`Pendientes ordenadas por fecha límite · cierre de la etapa: ${formatearFecha(CIERRE_ETAPA)}`}
      >
        <button type="button" className="boton boton-secundario" disabled={pendientes.length === 0} onClick={recordarATodos}>
          Recordatorio a todos los pendientes
        </button>
      </EncabezadoPagina>

      {vencidas.length > 0 ? (
        <div className="banner-alerta" role="alert">
          <p>
            <strong>{plural(vencidas.length, "revisión vencida", "revisiones vencidas")}.</strong> Considere reasignar
            para no retrasar la publicación de resultados.
          </p>
          <button
            type="button"
            className="boton boton-peligro"
            aria-pressed={soloVencidas}
            onClick={() => setSoloVencidas(!soloVencidas)}
          >
            {soloVencidas ? "Ver todas las pendientes" : "Ver solo vencidas"}
          </button>
        </div>
      ) : (
        <div className="banner-alerta banner-ok">
          <p>No hay revisiones vencidas. Todas las pendientes están dentro del plazo.</p>
        </div>
      )}

      <div className="tarjeta-tabla">
        <table className="tabla">
          <thead>
            <tr>
              <th>CÓDIGO</th>
              <th className="columna-secundaria">TRABAJO</th>
              <th>REVISOR</th>
              <th>FECHA LÍMITE</th>
              <th>ESTADO</th>
              <th className="derecha">ACCIÓN</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((revision) => {
              const trabajo = buscarPorId(trabajos, revision.trabajoId);
              const revisor = buscarPorId(REVISORES, revision.revisorId);
              const dias = diasHasta(revision.fechaLimite);
              const vencida = dias < 0;
              const yaRecordada = recordadas.includes(revision.id);
              return (
                <tr key={revision.id} className={vencida ? "fila-vencida" : ""}>
                  <td>
                    <strong>{trabajo.codigo}</strong>
                  </td>
                  <td className="columna-secundaria">
                    <p className="texto-fuerte">{trabajo.titulo}</p>
                  </td>
                  <td>{revisor.nombre}</td>
                  <td className={vencida ? "texto-peligro" : "texto-fuerte"}>{formatearFecha(revision.fechaLimite)}</td>
                  <td>
                    {vencida ? (
                      <span className="insignia insignia-vencida">Vencida · {textoDias(-dias)}</span>
                    ) : dias === 0 ? (
                      <span className="insignia insignia-pendiente">Vence hoy</span>
                    ) : (
                      <span className="insignia insignia-pendiente">Pendiente · {textoDias(dias)}</span>
                    )}
                  </td>
                  <td className="derecha">
                    {vencida ? (
                      <button type="button" className="accion accion-peligro" onClick={() => setRevisionAReasignar(revision)}>
                        Reasignar
                      </button>
                    ) : (
                      <button type="button" className="accion" disabled={yaRecordada} onClick={() => recordar(revision)}>
                        {yaRecordada ? "Recordado ✓" : "Recordar"}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {visibles.length === 0 && (
          <p className="sin-resultados">{soloVencidas ? "No hay revisiones vencidas." : "No hay revisiones pendientes."}</p>
        )}
      </div>

      <div className="resumen">
        <div className="resumen-item resumen-entregadas">
          Revisiones entregadas
          <span className="resumen-valor texto-exito">
            {entregadas} de {revisiones.length}
          </span>
        </div>
        <div className="resumen-item resumen-plazo">
          Pendientes en plazo
          <span className="resumen-valor texto-advertencia">
            {enPlazo}
          </span>
        </div>
        <div className="resumen-item resumen-vencidas">
          Vencidas
          <span className="resumen-valor texto-peligro">{vencidas.length}</span>
        </div>
      </div>

      {revisionAReasignar !== null && (
        <ModalReasignar
          revision={revisionAReasignar}
          trabajo={buscarPorId(trabajos, revisionAReasignar.trabajoId)}
          revisiones={revisiones}
          onCancelar={() => setRevisionAReasignar(null)}
          onConfirmar={confirmarReasignacion}
        />
      )}
    </>
  );
}
