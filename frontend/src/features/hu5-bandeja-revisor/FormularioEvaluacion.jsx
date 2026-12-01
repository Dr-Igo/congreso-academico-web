import { useMemo, useState } from 'react'
import './FormularioEvaluacion.css'
import { guardarEvaluacion } from './servicio'

export function FormularioEvaluacion({ trabajo, onCancelar, onGuardar }) {
  const criterios = trabajo.criterios ?? []
  const evalPrevia = trabajo.evaluacion

  const [puntajes, setPuntajes] = useState(() => {
    const mapa = {}
    criterios.forEach((c) => {
      const det = evalPrevia?.detalles?.find((d) => d.criterioId === c.id)
      mapa[c.id] = det ? String(det.puntaje) : ''
    })
    return mapa
  })

  const [comentarios, setComentarios] = useState(() => {
    const mapa = {}
    criterios.forEach((c) => {
      const det = evalPrevia?.detalles?.find((d) => d.criterioId === c.id)
      mapa[c.id] = det?.comentario ?? ''
    })
    return mapa
  })

  const [recomendacion, setRecomendacion] = useState(evalPrevia?.recomendacion ?? '')
  const [comentarioAutor, setComentarioAutor] = useState(evalPrevia?.comentarioAutor ?? '')
  const [observacionComite, setObservacionComite] = useState(evalPrevia?.observacionComite ?? '')
  const [intentoEnvio, setIntentoEnvio] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [mensajeError, setMensajeError] = useState('')
  const [horaBorrador, setHoraBorrador] = useState(evalPrevia ? 'Borrador cargado' : '')

  const calcularPromedio = useMemo(() => {
    let sumaPonderada = 0
    let sumaPesos = 0
    let criteriosLlenos = 0

    criterios.forEach((crit) => {
      const val = puntajes[crit.id]
      if (val !== '' && val !== undefined) {
        sumaPonderada += Number(val) * crit.peso
        sumaPesos += crit.peso
        criteriosLlenos++
      }
    })

    const valor = sumaPesos > 0 ? (sumaPonderada / sumaPesos).toFixed(1) : '--'
    return { valor, criteriosLlenos }
  }, [puntajes, criterios])

  const manejarPuntaje = (criterioId, valor) => {
    if (valor === '' || (Number(valor) >= 0 && Number(valor) <= 20)) {
      setPuntajes({ ...puntajes, [criterioId]: valor })
    }
  }

  const enviarAlServidor = async (enviarDefinitivo) => {
    setMensajeError('')
    if (enviarDefinitivo) {
      setIntentoEnvio(true)
      if (
        calcularPromedio.criteriosLlenos < criterios.length ||
        !recomendacion ||
        !comentarioAutor.trim()
      ) {
        return
      }
    }

    try {
      setGuardando(true)
      const detalles = criterios.map((c) => ({
        criterioId: c.id,
        puntaje: puntajes[c.id],
        comentario: comentarios[c.id] ?? '',
      }))

      await guardarEvaluacion(trabajo.asignacionId, {
        enviar: enviarDefinitivo,
        recomendacion,
        comentarioAutor,
        observacionComite,
        detalles,
      })

      if (!enviarDefinitivo) {
        const ahora = new Date().toTimeString().slice(0, 5)
        setHoraBorrador(`Borrador guardado a las ${ahora}`)
      }
      await onGuardar()
    } catch (err) {
      setMensajeError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  const obtenerEstiloRadio = (opcion) => {
    if (recomendacion !== opcion) return {}
    if (opcion === 'Aceptar') return { borderColor: '#1E7F4D', backgroundColor: '#F0F8F4', color: '#17653D', fontWeight: '600' }
    if (opcion === 'Aceptar con observaciones') return { borderColor: '#B7791F', backgroundColor: '#FFFDF7', color: '#975A16', fontWeight: '600' }
    if (opcion === 'Rechazar') return { borderColor: '#B4322B', backgroundColor: '#FEF2F2', color: '#9B2C26', fontWeight: '600' }
    return {}
  }

  return (
    <div className="eval-wrapper">
      <div className="eval-breadcrumb">
        Mi bandeja &gt; {trabajo.codigo} &gt; Evaluación
      </div>

      {mensajeError && (
        <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #B4322B', color: '#9B2C26', padding: '12px 16px', borderRadius: '4px', marginBottom: '16px', fontSize: '14px' }}>
          {mensajeError}
        </div>
      )}

      <div className="eval-header-grid">
        <div>
          <div className="eval-tags">
            <span className="eval-tag-id">{trabajo.codigo}</span>
            <span style={{ backgroundColor: '#F6E9EC', color: '#5C1925', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' }}>
              {trabajo.tema}
            </span>
            <span className="eval-tag-normal">{trabajo.tipo}</span>
          </div>
          <h1 className="eval-title">{trabajo.titulo}</h1>
          <p className="eval-abstract">{trabajo.resumen}</p>
        </div>
        <div className="eval-actions-top">
          {trabajo.enlaceDocumento ? (
            <a href={trabajo.enlaceDocumento} target="_blank" rel="noreferrer" className="btn-outline" style={{ textDecoration: 'none', textAlign: 'center' }}>
              Abrir documento
            </a>
          ) : (
            <button type="button" className="btn-outline" disabled>Sin documento adjunto</button>
          )}
          <span className="eval-deadline">Fecha límite: {trabajo.fechaLimite}</span>
          <span className="eval-blind-notice">Revisión ciega: no verá los nombres de los autores.</span>
        </div>
      </div>

      <div className="eval-main-grid">
        <div className="eval-table-container">
          <div className="eval-row header">
            <div>Criterio</div>
            <div style={{ textAlign: 'center' }}>Peso</div>
            <div style={{ textAlign: 'center' }}>Puntaje (0-20)</div>
            <div>Comentario del criterio</div>
          </div>

          {criterios.map((crit) => (
            <div key={crit.id} className="eval-row">
              <div style={{ fontWeight: '600', fontSize: '14px' }}>{crit.nombre}</div>
              <div style={{ textAlign: 'center', fontSize: '14px', color: '#6F6663' }}>{crit.peso} %</div>
              <div style={{ textAlign: 'center' }}>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="20"
                  className="eval-score-input"
                  placeholder={intentoEnvio && puntajes[crit.id] === '' ? '—' : ''}
                  style={intentoEnvio && puntajes[crit.id] === '' ? { borderColor: '#B4322B', backgroundColor: '#FEF2F2' } : {}}
                  value={puntajes[crit.id] ?? ''}
                  onChange={(e) => manejarPuntaje(crit.id, e.target.value)}
                />
              </div>
              <div>
                <textarea
                  className="eval-textarea"
                  placeholder="Escriba su comentario..."
                  value={comentarios[crit.id] ?? ''}
                  onChange={(e) => setComentarios({ ...comentarios, [crit.id]: e.target.value })}
                />
                {intentoEnvio && puntajes[crit.id] === '' && (
                  <p style={{ color: '#B4322B', fontSize: '12px', marginTop: '4px', fontWeight: '600' }}>
                    Ingrese un puntaje entre 0 y 20.
                  </p>
                )}
              </div>
            </div>
          ))}

          <div className="eval-row footer">
            <div style={{ gridColumn: '1 / 4', fontWeight: '600', color: '#6F6663', fontSize: '14px' }}>
              Promedio ponderado provisional ({calcularPromedio.criteriosLlenos} de {criterios.length} criterios)
            </div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', textAlign: 'right' }}>
              {calcularPromedio.valor}
            </div>
          </div>
        </div>

        <div className="eval-sidebar">
          <div className="eval-sidebar-title" style={intentoEnvio && !recomendacion ? { color: '#B4322B' } : {}}>
            Recomendación *
          </div>
          <div className="eval-radio-group">
            {['Aceptar', 'Aceptar con observaciones', 'Rechazar'].map((opcion) => (
              <label
                key={opcion}
                className={`eval-radio-label ${recomendacion === opcion ? 'active' : ''}`}
                style={obtenerEstiloRadio(opcion)}
              >
                <input
                  type="radio"
                  name="recomendacion"
                  value={opcion}
                  checked={recomendacion === opcion}
                  onChange={(e) => setRecomendacion(e.target.value)}
                  className="eval-radio-input"
                />
                {opcion}
              </label>
            ))}
          </div>
          {intentoEnvio && !recomendacion && (
            <p style={{ color: '#B4322B', fontSize: '12px', marginBottom: '12px', fontWeight: '600' }}>
              Debe seleccionar una recomendación.
            </p>
          )}
          <div className="eval-notice-box">
            Los comentarios al autor se publican con el dictamen. Las observaciones al comité son confidenciales.
          </div>
        </div>
      </div>

      <div className="eval-bottom-grid">
        <div>
          <div className="eval-sidebar-title" style={intentoEnvio && !comentarioAutor.trim() ? { color: '#B4322B' } : {}}>
            Comentarios al autor *
          </div>
          <textarea
            className="eval-textarea"
            style={{ minHeight: '120px', ...(intentoEnvio && !comentarioAutor.trim() ? { borderColor: '#B4322B', backgroundColor: '#FEF2F2' } : {}) }}
            value={comentarioAutor}
            onChange={(e) => setComentarioAutor(e.target.value)}
          />
        </div>
        <div>
          <div className="eval-sidebar-title">Observaciones al comité (Confidencial)</div>
          <textarea
            className="eval-textarea"
            style={{ minHeight: '120px' }}
            value={observacionComite}
            onChange={(e) => setObservacionComite(e.target.value)}
          />
        </div>
      </div>

      <div className="eval-footer">
        <span style={{ fontSize: '13px', color: '#6F6663' }}>{horaBorrador}</span>
        <div style={{ display: 'flex', gap: '16px' }}>
          <button type="button" onClick={onCancelar} className="btn-outline" disabled={guardando}>
            Volver
          </button>
          <button type="button" onClick={() => enviarAlServidor(false)} className="btn-outline" disabled={guardando}>
            Guardar borrador
          </button>
          <button type="button" onClick={() => enviarAlServidor(true)} className="btn-primary" disabled={guardando}>
            {guardando ? 'Enviando...' : 'Enviar recomendación'}
          </button>
        </div>
      </div>
    </div>
  )
}