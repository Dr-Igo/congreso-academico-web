import { Link } from 'react-router-dom'

function SiteFooter() {
  return (
    <footer className="hu1-footer">
      <div className="hu1-container hu1-footer-grid">
        <div>
          <strong className="hu1-footer-brand">Congreso Académico Estudiantil</strong>
          <p>Facultad de Ingeniería · Universidad de Lima, Av. Javier</p>
          <p>Prado Este 4600, Santiago de Surco, Lima.</p>
        </div>
        <div>
          <strong className="hu1-footer-title">El congreso</strong>
          <Link to="/#bases">Bases y requisitos</Link>
          <Link to="/#ejes">Ejes temáticos</Link>
          <Link to="/#programa">Programa</Link>
        </div>
        <div>
          <strong className="hu1-footer-title">Participantes</strong>
          <Link to="/registro">Guía para autores</Link>
          <Link to="/iniciar-sesion">Guía para revisores</Link>
          <Link to="/#preguntas">Preguntas frecuentes</Link>
        </div>
        <div>
          <strong className="hu1-footer-title">Contacto</strong>
          <a href="mailto:congreso@ulima.edu.pe">congreso@ulima.edu.pe</a>
          <p>(01) 437 6767 anexo 30450</p>
        </div>
      </div>
      <div className="hu1-footer-bottom">
        <div className="hu1-container">
          <span>© 2026 Universidad de Lima. Todos los derechos reservados.</span>
          <span><Link to="/#terminos">Términos de uso</Link><Link to="/#privacidad">Política de privacidad</Link></span>
        </div>
      </div>
    </footer>
  )
}

export default SiteFooter
