import { useEffect, useState } from 'react'
import './ConsolidadoTrabajo.css'
import { obtenerConsolidado, registrarDictamen } from '../hu5-bandeja-revisor/servicio'

export function ConsolidadoTrabajo({ trabajo, onVolver }) {
  const identificador = trabajo?.id ?? trabajo?.code ?? 'TRB-2026-042'

  const [data, setData] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [modalDecisionAbierto, setModalDecisionAbierto] = useState(false)
  const [decisionFinal, setDecisionFinal] = useState('')
  const [retroalimentacion, setRetroalimentacion] = useState('')
  const [guardandoDecision, setGuardandoDecision] = useState(false)
  const [errorModal, setErrorModal] = useState('')

  const cargarConsolidado = async () => {
    try {
      setCargando(true)
      setError('')
      const res = await obtenerConsolidado(identificador)
      setData(res)
      if (res.dictamen) {
        setDecisionFinal(res.dictamen.decision)
        setRetroalimentacion(res.dictamen.retroalimentacion)
      } else {
        setRetroalimentacion(res.textoSugerido ?? '')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargarConsolidado()
  }, [identificador])

  const guardarDecision = async (publicar) => {
    setErrorModal('')
    if (!decisionFinal) {
      setErrorModal('Debe seleccionar una decisión (Aceptar o Rechazar).')
      return
    }
    if (publicar && !retroalimentacion.trim()) {
      setErrorModal('Debe redactar la retroalimentación al autor.')
      return
    }

    try {
      setGuardandoDecision(true)
      await registrarDictamen(data.trabajo.id, {
        decision: decisionFinal,
        retroalimentacion,
        publicar,
      })
      setModalDecisionAbierto(false)
      if (publicar) {
        onVolver()
      } else {
        await cargarConsolidado()
      }
    } catch (err) {
      setErrorModal(err.message)
    } finally {
      setGuardandoDecision(false)
    }
  }

  if (cargando) {
    return <div className="cons-wrapper"><p style={{ color: '#6F6663' }}>Cargando consolidado...</p></div>
  }

  if (error || !data) {
    return (
      <div className="cons-wrapper">
        <p style={{ color: '#B4322B', marginBottom: '16px' }}>{error || 'No se encontró el consolidado.'}</p>
        <button type="button" onClick={onVolver} className="btn-outline">Volver a la lista de trabajos</button>
      </div>
    )
  }

  const { trabajo: info, criterios, metricas, revisores, promediosPorCriterio, dictamen } = data
  const yaPublicado = Boolean(dictamen?.publicado)

  const badgeRec = (rec) => {
    if (rec === 'Aceptar') return <span className="badge-success">{rec}</span>
    if (rec === 'Aceptar con observaciones') return <span className="badge-warning">{rec}</span>
    if (rec === 'Rechazar') return <span className="badge-danger" style={{ color: '#B4322B', fontWeight: '600' }}>{rec}</span>
    return <span style={{ color: '#6F6663' }}>Pendiente</span>
  }

  return (
    <div className="cons-wrapper">
      <div className="cons-breadcrumb">
        Trabajos recibidos &gt; {info.codigo} &gt; Consolidado
      </div>

      <div className="cons-header">
        <div>
          <div className="flex gap-3 text-sm mb-2">
            <span className="font-semibold text-[#B7791F]">{info.codigo}</span>
            <span className="border border-[#B7791F] text-[#B7791F] px-2 rounded font-semibold text-xs flex items-center">
              {info.estado} · {metricas.totalEntregadas} de {metricas.totalAsignadas} entregadas
            </span>
          </div>
          <h1 className="cons-title">{info.titulo}</h1>
          <p className="cons-subtitle">
            {info.eje} · {info.tipo} · {info.autor} {info.coautores ? `y ${info.coautores}` : ''}
          </p>
        </div>
        <div className="cons-actions">
          {info.enlaceDocumento && (
            <a href={info.enlaceDocumento} target="_blank" rel="noreferrer" className="btn-outline" style={{ textDecoration: 'none' }}>
              Ver documento
            </a>
          )}
          <button
            type="button"
            className="btn-primary"
            disabled={yaPublicado}
            onClick={() => setModalDecisionAbierto(true)}
          >
            {yaPublicado ? `Decisión publicada (${dictamen.decision})` : 'Registrar decisión final'}
          </button>
        </div>
      </div>

      <div className="cons-metrics-grid">
        <div className="cons-metric-card">
          <div className="cons-metric-label">Puntaje Promedio</div>
          <div className="cons-metric-value">
            {metricas.promedioGeneral ?? '--'} <span className="cons-metric-sub">de 20</span>
          </div>
        </div>
        <div className="cons-metric-card">
          <div className="cons-metric-label">Dispersión</div>
          <div className="cons-metric-value">
            {metricas.dispersion} <span className="cons-metric-sub">diferencia máx.</span>
          </div>
        </div>
        <div className="cons-metric-card success-top">
          <div className="cons-metric-label">Recomiendan Aceptar</div>
          <div className="cons-metric-value">
            {metricas.recomiendanAceptar} de {metricas.totalEntregadas}{' '}
            <span className="cons-metric-sub">{metricas.conObservaciones} con observaciones</span>
          </div>
        </div>
        <div className="cons-metric-card">
          <div className="cons-metric-label">Última Entrega</div>
          <div className="cons-metric-value">
            {metricas.ultimaEntrega
              ? new Date(metricas.ultimaEntrega).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit' })
              : '--'}
          </div>
        </div>
      </div>

      <table className="cons-table">
        <thead>
          <tr>
            <th>Revisor</th>
            {criterios.map((c) => (
              <th key={c.id}>{c.nombre} {c.peso} %</th>
            ))}
            <th>Ponderado</th>
            <th>Recomendación</th>
          </tr>
        </thead>
        <tbody>
          {revisores.map((rev) => (
            <tr key={rev.asignacionId}>
              <td>Revisor {rev.numero} · {rev.revisorNombre}</td>
              {criterios.map((c) => (
                <td key={c.id}>{rev.puntajesPorCriterio[c.id] ?? '—'}</td>
              ))}
              <td className="font-bold">{rev.promedioPonderado ?? '—'}</td>
              <td>{badgeRec(rev.recomendacion)}</td>
            </tr>
          ))}
          <tr className="average-row">
            <td>Promedio por criterio</td>
            {criterios.map((c) => (
              <td key={c.id}>{promediosPorCriterio[c.id] ?? '—'}</td>
            ))}
            <td>{metricas.promedioGeneral ?? '—'}</td>
            <td></td>
          </tr>
        </tbody>
      </table>

      <div className="cons-comments-section">
        <h2 className="cons-comments-title">Comentarios al autor reunidos</h2>
        <div className="cons-comments-grid">
          {revisores.map((rev) => (
            <div key={rev.asignacionId} className="cons-comment-box">
              <div className="cons-comment-author">Revisor {rev.numero}</div>
              <p className="cons-comment-text">{rev.comentarioAutor || 'Sin comentario registrado.'}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid #E4DFDA', display: 'flex', justifyContent: 'flex-start' }}>
        <button type="button" onClick={onVolver} className="btn-outline">Volver a la lista de trabajos</button>
      </div>

      {modalDecisionAbierto && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button type="button" className="modal-close" onClick={() => setModalDecisionAbierto(false)}>✕</button>

            <h2 className="modal-title">Decisión final del comité</h2>
            <p className="modal-subtitle">
              {info.codigo} · promedio {metricas.promedioGeneral ?? '--'} · {metricas.totalEntregadas} revisiones entregadas
            </p>

            {errorModal && (
              <p style={{ color: '#B4322B', fontSize: '13px', fontWeight: '600', marginBottom: '12px' }}>
                {errorModal}
              </p>
            )}

            <div className="decision-grid">
              <label className={`decision-card accept ${decisionFinal === 'Aceptado' ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="decision"
                  value="Aceptado"
                  checked={decisionFinal === 'Aceptado'}
                  onChange={(e) => setDecisionFinal(e.target.value)}
                />
                <div>
                  <h4>Aceptar</h4>
                  <p>Pasa al programa del congreso.</p>
                </div>
              </label>

              <label className={`decision-card reject ${decisionFinal === 'Rechazado' ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="decision"
                  value="Rechazado"
                  checked={decisionFinal === 'Rechazado'}
                  onChange={(e) => setDecisionFinal(e.target.value)}
                />
                <div>
                  <h4>Rechazar</h4>
                  <p>No participa en esta edición.</p>
                </div>
              </label>
            </div>

            <div className="modal-textarea-header">
              <label>Retroalimentación al autor *</label>
              <button
                type="button"
                className="modal-link"
                onClick={() => setRetroalimentacion(data.textoSugerido ?? '')}
              >
                Restaurar texto de los revisores
              </button>
            </div>

            <textarea
              className="textarea-full"
              value={retroalimentacion}
              onChange={(e) => setRetroalimentacion(e.target.value)}
            />
            <p style={{ fontSize: '12px', color: '#6F6663', marginTop: '8px' }}>
              Precargado con los comentarios al autor de los revisores. Puede editarlo antes de publicar.
            </p>

            <div className="modal-warning">
              Al publicar, el autor de correspondencia recibirá el dictamen y el resultado será visible en su detalle del trabajo.<br />
              <strong>La decisión no se puede modificar después.</strong>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn-outline" onClick={() => setModalDecisionAbierto(false)} disabled={guardandoDecision}>
                Cancelar
              </button>
              <button type="button" className="btn-outline" onClick={() => guardarDecision(false)} disabled={guardandoDecision}>
                Guardar sin publicar
              </button>
              <button type="button" className="btn-danger" onClick={() => guardarDecision(true)} disabled={guardandoDecision}>
                {guardandoDecision ? 'Publicando...' : 'Publicar decisión'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}