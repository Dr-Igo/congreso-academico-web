// PIE DE PÁGINA: franja inferior con datos del congreso.

export default function PiePagina() {
  return (
    <footer className="pie-pagina">
      <div className="contenedor">
        <div className="pie-columnas">
          <div className="pie-columna pie-col-marca">
            <p className="pie-marca">Congreso Académico Estudiantil</p>
            <p className="pie-texto">
              Facultad de Ingeniería · Universidad de Lima. Av. Javier Prado Este 4600, Santiago de Surco, Lima.
            </p>
          </div>
          <div className="pie-columna pie-col-congreso">
            <p className="pie-titulo">EL CONGRESO</p>
            <p className="pie-texto">Bases y requisitos</p>
            <p className="pie-texto">Ejes temáticos</p>
            <p className="pie-texto">Programa</p>
          </div>
          <div className="pie-columna pie-col-participantes">
            <p className="pie-titulo">PARTICIPANTES</p>
            <p className="pie-texto">Guía para autores</p>
            <p className="pie-texto">Guía para revisores</p>
            <p className="pie-texto">Preguntas frecuentes</p>
          </div>
          <div className="pie-columna pie-col-contacto">
            <p className="pie-titulo">CONTACTO</p>
            <p className="pie-texto">congreso@ulima.edu.pe</p>
            <p className="pie-texto">(01) 437 6767 anexo 30450</p>
          </div>
        </div>
        <div className="pie-legal">
          <p className="pie-legal-izquierda">© 2026 Universidad de Lima. Todos los derechos reservados.</p>
          <p className="pie-legal-derecha">Términos de uso · Política de privacidad</p>
        </div>
      </div>
    </footer>
  );
}
