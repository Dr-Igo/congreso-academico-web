// COMPONENTE COMPARTIDO: título, subtítulo y botones de cada vista (los botones llegan como children).

export default function EncabezadoPagina({ titulo, subtitulo, children }) {
  return (
    <div className="encabezado-pagina">
      <h1 className="titulo-pagina">{titulo}</h1>
      <p className="subtitulo-pagina">{subtitulo}</p>
      {children && <div className="encabezado-acciones">{children}</div>}
    </div>
  );
}
