// ENCABEZADO: barra superior (logo, marca, estado) y pestañas de navegación.
// Las pestañas de otras historias muestran alert("No implementado").

export default function Encabezado({ vista, onCambiarVista, estadoEdicion }) {
  // Pestañas de otras historias: todavía no existen → alert("No implementado")
  const pestanasPendientes = ["Configuración", "Programa", "Tablero", "Usuarios"];

  function pestana(clave, texto) {
    return (
      <button
        type="button"
        className={vista === clave ? "pestana pestana-activa" : "pestana"}
        onClick={() => onCambiarVista(clave)}
      >
        {texto}
      </button>
    );
  }

  function pestanaPendiente(texto) {
    return (
      <button type="button" className="pestana" onClick={() => alert("No implementado")}>
        {texto}
      </button>
    );
  }

  return (
    <header>
      <div className="barra-superior">
        <div className="contenedor">
          <div className="logo">C</div>
          <div className="marca">
            <p className="marca-titulo">Congreso Académico Estudiantil</p>
            <p className="marca-sub">UNIVERSIDAD DE LIMA · EDICIÓN 2026</p>
          </div>
          <div className="estado-edicion">
            <span className="estado-edicion-etiqueta">ESTADO DE LA EDICIÓN</span>
            <span className="estado-edicion-valor">
              <span className="punto-estado">●</span>
              {estadoEdicion}
            </span>
          </div>
        </div>
      </div>

      <nav className="barra-nav" aria-label="Secciones del comité">
        <div className="contenedor">
          {pestanaPendiente(pestanasPendientes[0])}
          {pestana("trabajos", "Trabajos recibidos")}
          {pestana("revisores", "Revisores")}
          {pestana("seguimiento", "Seguimiento")}
          {pestanaPendiente(pestanasPendientes[1])}
          {pestanaPendiente(pestanasPendientes[2])}
          {pestanaPendiente(pestanasPendientes[3])}

          <div className="usuario">
            <div className="usuario-texto">
              <p className="usuario-nombre">Dra. Ana Salazar Bermúdez</p>
              <p className="usuario-rol">Rol: Comité organizador</p>
            </div>
            <span className="avatar">AS</span>
          </div>
        </div>
      </nav>
    </header>
  );
}
