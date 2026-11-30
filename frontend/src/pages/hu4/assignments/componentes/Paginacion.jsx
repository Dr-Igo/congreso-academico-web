// COMPONENTE COMPARTIDO: botones de página y resumen ("Mostrando 1-8 de 12").

export default function Paginacion({ pagina, totalPaginas, resumen, onCambiar }) {
  const numeros = [];
  for (let n = 1; n <= totalPaginas; n++) {
    numeros.push(n);
  }
  return (
    <div className="paginacion">
      <p className="paginacion-resumen">{resumen}</p>
      <div className="paginacion-botones">
        <button type="button" className="pagina-boton" disabled={pagina <= 1} onClick={() => onCambiar(pagina - 1)}>
          Anterior
        </button>
        {numeros.map((n) => (
          <button
            key={n}
            type="button"
            className={n === pagina ? "pagina-boton pagina-boton-activa" : "pagina-boton"}
            onClick={() => onCambiar(n)}
          >
            {n}
          </button>
        ))}
        <button type="button" className="pagina-boton" disabled={pagina >= totalPaginas} onClick={() => onCambiar(pagina + 1)}>
          Siguiente
        </button>
      </div>
    </div>
  );
}
