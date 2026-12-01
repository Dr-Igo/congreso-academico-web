import { Link, useLocation, useOutletContext } from 'react-router-dom'
import { useAuth } from '../../../lib/auth'

function fechaVisible(fecha, hora) {
  if (!fecha) return 'Por confirmar'
  return [fecha.split('-').reverse().join('/'), hora].filter(Boolean).join(' · ')
}

function LandingPage() {
  const location = useLocation()
  const successMessage = location.state?.successMessage
  const { edition, editionError } = useOutletContext()
  const { session } = useAuth()
  const canSubmit = ['autor', 'ambos'].includes(session?.role)
  const fechas = edition ? [
    ['Cierre de recepción de trabajos', fechaVisible(edition.recepcionFecha, edition.recepcionHora)],
    ['Cierre de la etapa de revisión', fechaVisible(edition.revisionFecha, edition.revisionHora)],
    ['Publicación de resultados', fechaVisible(edition.publicacionFecha, edition.publicacionHora)],
  ] : []

  return (
    <>
      {successMessage && (
        <div className="hu1-container hu1-home-message hu1-notice hu1-notice--success" role="status">
          <span aria-hidden="true">✓</span>
          <span>{successMessage}</span>
        </div>
      )}

      <section className="hu1-landing-hero" id="programa">
        <div className="hu1-container">
          <div>
            {edition?.sede && <p className="hu1-landing-kicker">{edition.sede}</p>}
            <h1>{edition?.nombre ?? 'Congreso Académico Estudiantil'}</h1>
            <p className="hu1-landing-summary" role={editionError ? 'alert' : undefined}>
              {edition?.descripcion || editionError || 'Consultando la edición vigente…'}
            </p>
          </div>
          <div className="hu1-landing-actions">
            {(!session || canSubmit) && edition?.estado === 'abierta' && (
              <Link className="hu1-button hu1-button--gold" to={canSubmit ? '/nuevo-trabajo' : '/iniciar-sesion'}>Enviar mi trabajo</Link>
            )}
            <Link className="hu1-button hu1-button--light" to="/#bases">Consultar las bases</Link>
          </div>
        </div>
      </section>

      <section className="hu1-landing-section" id="ejes">
        <div className="hu1-container">
          <div className="hu1-section-top">
            <h2>Ejes temáticos</h2>
            <Link className="hu1-text-link" to="/#bases">Ver bases completas</Link>
          </div>

          <div className="hu1-topic-grid">
            {edition?.ejes.map(({ id, nombre, descripcion }) => (
              <article className="hu1-topic-card" key={id}>
                <h3>{nombre}</h3>
                <p>{descripcion}</p>
              </article>
            ))}
          </div>

          <div className="hu1-landing-details" id="bases">
            <article className="hu1-detail-block">
              <h2>Fechas límite</h2>
              <dl className="hu1-detail-list">
                {fechas.map(([label, value]) => (
                  <div className="hu1-detail-row" key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </article>

            <article className="hu1-detail-block">
              <h2>Criterios de evaluación</h2>
              <dl className="hu1-detail-list">
                {edition?.criterios.map(({ id, nombre, peso }) => (
                  <div className="hu1-detail-row" key={id}>
                    <dt>{nombre}</dt>
                    <dd>{peso} %</dd>
                  </div>
                ))}
              </dl>
            </article>
          </div>
        </div>
      </section>
    </>
  )
}

export default LandingPage
