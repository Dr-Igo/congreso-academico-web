// VISTA 4.3 · LISTADO DE REVISORES: carga de cada revisor (asignadas, entregadas, vencidas).

import { useState } from "react";
import { POR_PAGINA, EJES, REVISORES } from "../datos.js";
import { plural, estadisticasDe } from "../utilidades.js";
import EncabezadoPagina from "../componentes/EncabezadoPagina.jsx";
import Paginacion from "../componentes/Paginacion.jsx";

export default function VistaRevisores({ revisiones }) {
  const [linea, setLinea] = useState("");
  const [institucion, setInstitucion] = useState("");
  const [soloVencidas, setSoloVencidas] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);

  // Estadísticas de cada revisor
  const conEstadisticas = REVISORES.map((revisor) => ({ ...revisor, ...estadisticasDe(revisor, revisiones) }));

  // Lista de instituciones sin repetir
  const instituciones = [];
  REVISORES.forEach((revisor) => {
    if (!instituciones.includes(revisor.institucion)) {
      instituciones.push(revisor.institucion);
    }
  });

  const totalVencidas = conEstadisticas.reduce((suma, r) => suma + r.vencidas, 0);
  const revisoresConVencidas = conEstadisticas.filter((r) => r.vencidas > 0).length;

  const texto = busqueda.trim().toLowerCase();
  const filtrados = conEstadisticas.filter((revisor) => {
    const coincideLinea = linea === "" || revisor.lineas.includes(linea);
    const coincideInstitucion = institucion === "" || revisor.institucion === institucion;
    const coincideVencidas = !soloVencidas || revisor.vencidas > 0;
    const coincideTexto = texto === "" || revisor.nombre.toLowerCase().includes(texto);
    return coincideLinea && coincideInstitucion && coincideVencidas && coincideTexto;
  });

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const inicio = (paginaActual - 1) * POR_PAGINA;
  const filas = filtrados.slice(inicio, inicio + POR_PAGINA);

  function cambiarFiltro(actualizar, valor) {
    actualizar(valor);
    setPagina(1);
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Revisores"
        subtitulo={`${plural(REVISORES.length, "revisor registrado", "revisores registrados")} · ${plural(revisiones.length, "revisión asignada", "revisiones asignadas")} · ${plural(totalVencidas, "vencida", "vencidas")}`}
      >
        <button type="button" className="boton boton-secundario" onClick={() => alert("No implementado")}>
          Invitar revisor
        </button>
      </EncabezadoPagina>

      <div className="filtros">
        <select className="control" aria-label="Línea de interés" value={linea} onChange={(e) => cambiarFiltro(setLinea, e.target.value)}>
          <option value="">Línea: todas</option>
          {EJES.map((nombre) => (
            <option key={nombre} value={nombre}>
              Línea: {nombre}
            </option>
          ))}
        </select>
        <select className="control" aria-label="Institución" value={institucion} onChange={(e) => cambiarFiltro(setInstitucion, e.target.value)}>
          <option value="">Institución: todas</option>
          {instituciones.map((nombre) => (
            <option key={nombre} value={nombre}>
              Institución: {nombre}
            </option>
          ))}
        </select>
        <button
          type="button"
          className={soloVencidas ? "filtro-vencidas filtro-vencidas-activo" : "filtro-vencidas"}
          aria-pressed={soloVencidas}
          onClick={() => cambiarFiltro(setSoloVencidas, !soloVencidas)}
        >
          Con revisiones vencidas · {revisoresConVencidas}
        </button>
        <input
          type="search"
          className="control buscador"
          aria-label="Buscar revisor"
          placeholder="Buscar revisor…"
          value={busqueda}
          onChange={(e) => cambiarFiltro(setBusqueda, e.target.value)}
        />
      </div>

      <div className="tarjeta-tabla">
        <table className="tabla">
          <thead>
            <tr>
              <th>REVISOR</th>
              <th className="columna-secundaria">INSTITUCIÓN</th>
              <th className="columna-secundaria">LÍNEAS DE INTERÉS</th>
              <th className="derecha">ASIGNADAS</th>
              <th className="derecha">ENTREGADAS</th>
              <th className="derecha">VENCIDAS</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((revisor) => (
              <tr key={revisor.id}>
                <td>
                  <strong>{revisor.nombre}</strong>
                </td>
                <td className="columna-secundaria">{revisor.institucion}</td>
                <td className="columna-secundaria">{revisor.lineas.join(" · ")}</td>
                <td className="derecha">{revisor.asignadas}</td>
                <td className="derecha texto-exito">{revisor.entregadas}</td>
                <td className={revisor.vencidas > 0 ? "derecha texto-peligro" : "derecha"}>{revisor.vencidas}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {filas.length === 0 && <p className="sin-resultados">Ningún revisor coincide con los filtros.</p>}

        <Paginacion
          pagina={paginaActual}
          totalPaginas={totalPaginas}
          onCambiar={setPagina}
          resumen={
            filtrados.length === 0
              ? "Sin resultados"
              : `Mostrando ${inicio + 1}–${inicio + filas.length} de ${plural(filtrados.length, "revisor", "revisores")}`
          }
        />
      </div>
    </>
  );
}
