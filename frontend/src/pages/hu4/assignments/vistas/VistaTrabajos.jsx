// VISTA 4.1 · TRABAJOS RECIBIDOS: métricas, filtros, tabla y paginación.
// Abre ModalAsignar para asignar revisores.

import { useState } from "react";
import { FECHA_CIERRE_RECEPCION, BORRADORES_FUERA_DE_PROCESO, POR_PAGINA, EJES, TIPOS, ESTADOS, REVISORES } from "../datos.js";
import { formatearFecha, plural, revisionesDe, claseInsignia, motivoNoAsignable } from "../utilidades.js";
import EncabezadoPagina from "../componentes/EncabezadoPagina.jsx";
import Paginacion from "../componentes/Paginacion.jsx";
import ModalAsignar from "../modales/ModalAsignar.jsx";

export default function VistaTrabajos({ trabajos, revisiones, onGuardarAsignacion }) {
  const [eje, setEje] = useState("");
  const [estado, setEstado] = useState("");
  const [tipo, setTipo] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);
  const [seleccionados, setSeleccionados] = useState([]);
  const [trabajosAAsignar, setTrabajosAAsignar] = useState([]); // vacío = modal cerrado

  const texto = busqueda.trim().toLowerCase();
  const filtrados = trabajos.filter((trabajo) => {
    const coincideEje = eje === "" || trabajo.eje === eje;
    const coincideEstado = estado === "" || trabajo.estado === estado;
    const coincideTipo = tipo === "" || trabajo.tipo === tipo;
    const textoTrabajo = `${trabajo.codigo} ${trabajo.titulo} ${trabajo.autor}`.toLowerCase();
    const coincideTexto = texto === "" || textoTrabajo.includes(texto);
    return coincideEje && coincideEstado && coincideTipo && coincideTexto;
  });

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const inicio = (paginaActual - 1) * POR_PAGINA;
  const filas = filtrados.slice(inicio, inicio + POR_PAGINA);

  // Métricas del resumen superior
  const enRevision = trabajos.filter((t) => t.estado === "En revisión").length;
  const sinRevisores = trabajos.filter((t) => revisionesDe(revisiones, t.id).length === 0).length;
  const conDecision = trabajos.filter((t) => t.estado === "Aceptado" || t.estado === "Rechazado").length;

  // Selección múltiple (solo trabajos que todavía admiten asignación)
  const asignablesDePagina = filas.filter((t) => motivoNoAsignable(t, revisiones) === "");
  const marcadosEnPagina = asignablesDePagina.filter((t) => seleccionados.includes(t.id)).length;
  const todosMarcados = asignablesDePagina.length > 0 && marcadosEnPagina === asignablesDePagina.length;

  function alternarUno(id) {
    if (seleccionados.includes(id)) {
      setSeleccionados(seleccionados.filter((x) => x !== id));
    } else {
      setSeleccionados([...seleccionados, id]);
    }
  }

  function alternarTodos() {
    if (todosMarcados) {
      const idsDePagina = asignablesDePagina.map((t) => t.id);
      setSeleccionados(seleccionados.filter((id) => !idsDePagina.includes(id)));
    } else {
      const faltantes = asignablesDePagina.filter((t) => !seleccionados.includes(t.id)).map((t) => t.id);
      setSeleccionados([...seleccionados, ...faltantes]);
    }
  }

  function cambiarFiltro(actualizar, valor) {
    actualizar(valor);
    setPagina(1);
  }

  function limpiarTodo() {
    setEje("");
    setEstado("");
    setTipo("");
    setBusqueda("");
    setPagina(1);
  }

  function abrirAsignacion() {
    setTrabajosAAsignar(trabajos.filter((t) => seleccionados.includes(t.id)));
  }

  function confirmarAsignacion(trabajoIds, revisorIds, fechaLimite) {
    onGuardarAsignacion(trabajoIds, revisorIds, fechaLimite);
    setSeleccionados([]);
    setTrabajosAAsignar([]);
  }

  const hayFiltros = eje !== "" || estado !== "" || tipo !== "" || texto !== "";
  const hayTrabajos = trabajos.length > 0;

  const subtitulo = hayTrabajos
    ? `${trabajos.length + BORRADORES_FUERA_DE_PROCESO} trabajos · ${trabajos.length} enviados · ${plural(BORRADORES_FUERA_DE_PROCESO, "borrador", "borradores")} fuera de proceso`
    : "Sin trabajos enviados por el momento";

  return (
    <>
      <EncabezadoPagina titulo="Trabajos recibidos" subtitulo={subtitulo}>
        {hayTrabajos && (
          <>
            <button type="button" className="boton boton-secundario" onClick={() => alert("No implementado")}>
              Exportar listado
            </button>
            <button
              type="button"
              className="boton boton-primario"
              disabled={seleccionados.length === 0}
              onClick={abrirAsignacion}
            >
              {seleccionados.length === 0
                ? "Asignar revisores"
                : `Asignar revisores (${plural(seleccionados.length, "seleccionado", "seleccionados")})`}
            </button>
          </>
        )}
      </EncabezadoPagina>

      {hayTrabajos && (
        <div className="metricas">
          <div className="metrica metrica-enviados">
            <p className="metrica-etiqueta">ENVIADOS</p>
            <p className="metrica-valor">{trabajos.length}</p>
          </div>
          <div className="metrica metrica-revision">
            <p className="metrica-etiqueta">EN REVISIÓN</p>
            <p className="metrica-valor">{enRevision}</p>
          </div>
          <div className="metrica metrica-sin-revisores">
            <p className="metrica-etiqueta">SIN REVISORES</p>
            <p className="metrica-valor">{sinRevisores}</p>
          </div>
          <div className="metrica metrica-decision">
            <p className="metrica-etiqueta">CON DECISIÓN</p>
            <p className="metrica-valor">{conDecision}</p>
          </div>
        </div>
      )}

      <div className="filtros">
        <select className="control" aria-label="Eje temático" value={eje} onChange={(e) => cambiarFiltro(setEje, e.target.value)}>
          <option value="">Eje: todos</option>
          {EJES.map((nombre) => (
            <option key={nombre} value={nombre}>
              Eje: {nombre}
            </option>
          ))}
        </select>
        <select className="control" aria-label="Estado" value={estado} onChange={(e) => cambiarFiltro(setEstado, e.target.value)}>
          <option value="">Estado: todos</option>
          {ESTADOS.map((nombre) => (
            <option key={nombre} value={nombre}>
              Estado: {nombre}
            </option>
          ))}
        </select>
        {hayTrabajos && (
          <select className="control" aria-label="Tipo de trabajo" value={tipo} onChange={(e) => cambiarFiltro(setTipo, e.target.value)}>
            <option value="">Tipo: todos</option>
            {TIPOS.map((nombre) => (
              <option key={nombre} value={nombre}>
                Tipo: {nombre}
              </option>
            ))}
          </select>
        )}
        <input
          type="search"
          className="control buscador"
          aria-label="Buscar trabajos"
          placeholder="Buscar por código, título o autor…"
          value={busqueda}
          onChange={(e) => cambiarFiltro(setBusqueda, e.target.value)}
        />
      </div>

      {hayFiltros && (
        <div className="chips">
          <span className="chips-titulo">Filtros activos:</span>
          {eje !== "" && (
            <span className="chip">
              Eje: {eje}
              <button type="button" className="chip-quitar" aria-label="Quitar filtro de eje" onClick={() => cambiarFiltro(setEje, "")}>
                ×
              </button>
            </span>
          )}
          {estado !== "" && (
            <span className="chip">
              Estado: {estado}
              <button type="button" className="chip-quitar" aria-label="Quitar filtro de estado" onClick={() => cambiarFiltro(setEstado, "")}>
                ×
              </button>
            </span>
          )}
          {tipo !== "" && (
            <span className="chip">
              Tipo: {tipo}
              <button type="button" className="chip-quitar" aria-label="Quitar filtro de tipo" onClick={() => cambiarFiltro(setTipo, "")}>
                ×
              </button>
            </span>
          )}
          {texto !== "" && (
            <span className="chip">
              Búsqueda: “{busqueda.trim()}”
              <button type="button" className="chip-quitar" aria-label="Quitar búsqueda" onClick={() => cambiarFiltro(setBusqueda, "")}>
                ×
              </button>
            </span>
          )}
          <button type="button" className="enlace-limpiar" onClick={limpiarTodo}>
            Limpiar todo
          </button>
        </div>
      )}

      {!hayTrabajos ? (
        <div className="vacio">
          <div className="vacio-icono">▤</div>
          <h2 className="vacio-titulo">Todavía no hay trabajos enviados</h2>
          <p className="vacio-texto">
            La recepción está abierta hasta el {formatearFecha(FECHA_CIERRE_RECEPCION)}. Cuando los autores envíen sus
            trabajos aparecerán aquí para asignar revisores.
          </p>
          <button type="button" className="boton boton-secundario" onClick={() => alert("No implementado")}>
            Revisar la configuración de la edición
          </button>
        </div>
      ) : (
        <div className="tarjeta-tabla">
          <table className="tabla">
            <thead>
              <tr>
                <th className="col-casilla">
                  <input
                    type="checkbox"
                    aria-label="Seleccionar todos los trabajos de esta página"
                    checked={todosMarcados}
                    disabled={asignablesDePagina.length === 0}
                    onChange={alternarTodos}
                  />
                </th>
                <th>CÓDIGO</th>
                <th>TÍTULO</th>
                <th className="columna-secundaria">EJE TEMÁTICO</th>
                <th className="columna-secundaria">TIPO DE TRABAJO</th>
                <th>REVISORES</th>
                <th>ESTADO</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((trabajo) => {
                const asignadas = revisionesDe(revisiones, trabajo.id);
                const entregadas = asignadas.filter((r) => r.estado === "entregada").length;
                const motivo = motivoNoAsignable(trabajo, revisiones);
                const marcado = seleccionados.includes(trabajo.id);
                return (
                  <tr key={trabajo.id} className={marcado ? "fila-seleccionada" : ""}>
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Seleccionar ${trabajo.codigo}`}
                        title={motivo}
                        checked={marcado}
                        disabled={motivo !== ""}
                        onChange={() => alternarUno(trabajo.id)}
                      />
                    </td>
                    <td>
                      <strong>{trabajo.codigo}</strong>
                    </td>
                    <td>
                      <p className="texto-fuerte">{trabajo.titulo}</p>
                      <p className="texto-apagado">{trabajo.autor}</p>
                    </td>
                    <td className="columna-secundaria">{trabajo.eje}</td>
                    <td className="columna-secundaria">{trabajo.tipo}</td>
                    <td>
                      {asignadas.length === 0 ? (
                        <span className="texto-peligro">Sin asignar</span>
                      ) : (
                        <span>
                          {asignadas.length} {asignadas.length === 1 ? "asignado" : "asignados"} · {entregadas}{" "}
                          {entregadas === 1 ? "entregada" : "entregadas"}
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={claseInsignia(trabajo.estado)}>{trabajo.estado}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filas.length === 0 && (
            <div className="sin-resultados">
              <p>Ningún trabajo coincide con los filtros.</p>
              <button type="button" className="boton boton-secundario" onClick={limpiarTodo}>
                Limpiar filtros
              </button>
            </div>
          )}

          <Paginacion
            pagina={paginaActual}
            totalPaginas={totalPaginas}
            onCambiar={setPagina}
            resumen={
              filtrados.length === 0
                ? "Sin resultados"
                : `Mostrando ${inicio + 1}–${inicio + filas.length} de ${plural(filtrados.length, "trabajo", "trabajos")}${
                    seleccionados.length > 0 ? ` · ${plural(seleccionados.length, "seleccionado", "seleccionados")}` : ""
                  }`
            }
          />
        </div>
      )}

      {trabajosAAsignar.length > 0 && (
        <ModalAsignar
          trabajos={trabajosAAsignar}
          revisiones={revisiones}
          onCancelar={() => setTrabajosAAsignar([])}
          onConfirmar={confirmarAsignacion}
        />
      )}
    </>
  );
}
