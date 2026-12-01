import './FormularioEvaluacion.css'

export function FormularioEvaluacionLectura({ trabajo, onVolver }) {
  const criterios = trabajo.criterios ?? []
  const ev = trabajo.evaluacion ?? {}
  const detalles = ev.detalles ?? []

  return (
    <div className="eval-wrapper">
      <div style={{ backgroundColor: '#EAF5F0', border: '1px solid #1E7F4D', color: '#1E7F4D', padding: '16px', borderRadius: '4px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px', fontWeight: '500' }}>
        <div style={{ backgroundColor: '#1E7F4D', color: 'white', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '12px', fontWeight: 'bold', flexShrink: 0 }}>✓</div>
        <span>Evaluación enviada y sellada. Ya no admite cambios; si necesita corregirla, solicítelo al comité.</span>
      </div>

      <div className="eval-breadcrumb">
        Mi bandeja &gt; {trabajo.codigo} &gt; Evaluación
      </div>

      <div className="eval-header-grid">
        <div>
          <div className="eval-tags">
            <span className="eval-tag-id">{trabajo.codigo}</span>
            <span style={{ backgroundColor: '#F6E9EC', color: '#5C1925', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' }}>{trabajo.tema}</span>
            <span className="eval-tag-normal">{trabajo.tipo}</span>
            <span style={{ border: '1px solid #E4DFDA', color: '#6F6663', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', backgroundColor: '#FBFAF8' }}>Solo lectura</span>
          </div>
          <h1 className="eval-title">{trabajo.titulo}</h1>
        </div>
        <div className="eval-actions-top">
          {trabajo.enlaceDocumento && (
            <a href={trabajo.enlaceDocumento} target="_blank" rel="noreferrer" className="btn-outline" style={{ textDecoration: 'none', textAlign: 'center' }}>
              Abrir documento
            </a>
          )}
          <div style={{ marginTop: '16px', border: '1px solid #B7791F', color: '#B7791F', padding: '8px 16px', borderRadius: '4px', fontSize: '14px', fontWeight: '600', backgroundColor: '#FDFBF7' }}>
            Recomendación: {ev.recomendacion ?? '—'}
          </div>
        </div>
      </div>

      <div className="eval-main-grid">
        <div className="eval-table-container">
          <div className="eval-row header">
            <div>Criterio</div>
            <div style={{ textAlign: 'center' }}>Peso</div>
            <div style={{ textAlign: 'center' }}>Puntaje</div>
            <div>Comentario del criterio</div>
          </div>

          {criterios.map((crit) => {
            const det = detalles.find((d) => d.criterioId === crit.id)
            return (
              <div key={crit.id} className="eval-row">
                <div style={{ fontWeight: '600', fontSize: '14px' }}>{crit.nombre}</div>
                <div style={{ textAlign: 'center', fontSize: '14px', color: '#6F6663' }}>{crit.peso} %</div>
                <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '15px' }}>{det?.puntaje ?? '—'}</div>
                <div style={{ fontSize: '14px', color: '#6F6663' }}>{det?.comentario || 'Sin comentario'}</div>
              </div>
            )
          })}

          <div className="eval-row footer">
            <div style={{ gridColumn: '1 / 4', fontWeight: '600', color: '#6F6663', fontSize: '14px' }}>
              Promedio ponderado final
            </div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', textAlign: 'right', color: '#7A2231' }}>
              {ev.promedioPonderado ?? '--'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ border: '1px solid #E4DFDA', borderRadius: '4px', padding: '24px', backgroundColor: 'white' }}>
            <h3 style={{ fontSize: '12px', color: '#6F6663', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600', margin: '0 0 16px 0' }}>Datos de la entrega</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '14px' }}>
              <span style={{ color: '#6F6663' }}>Enviada</span>
              <span style={{ fontWeight: '600', color: '#1F1A1B' }}>
                {ev.enviadaAt ? new Date(ev.enviadaAt).toLocaleDateString('es-PE') : 'Registrada'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span style={{ color: '#6F6663' }}>Estado</span>
              <span style={{ fontWeight: '600', color: '#1F1A1B' }}>Cerrada</span>
            </div>
          </div>
          <div style={{ backgroundColor: '#FBFAF8', border: '1px solid #E4DFDA', borderRadius: '4px', padding: '16px', fontSize: '13px', color: '#6F6663', lineHeight: '1.5' }}>
            Los campos se muestran como texto: en modo lectura no hay controles de edición ni botón de envío.
          </div>
        </div>
      </div>

      <div className="eval-bottom-grid">
        <div style={{ border: '1px solid #E4DFDA', padding: '24px', borderRadius: '4px', backgroundColor: 'white' }}>
          <h3 style={{ fontSize: '12px', color: '#6F6663', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600', margin: '0 0 16px 0' }}>Comentarios al autor</h3>
          <p style={{ fontSize: '14px', color: '#1F1A1B', lineHeight: '1.6', margin: '0' }}>{ev.comentarioAutor}</p>
        </div>
        {ev.observacionComite && (
          <div style={{ border: '1px solid #E4DFDA', padding: '24px', borderRadius: '4px', backgroundColor: 'white' }}>
            <h3 style={{ fontSize: '12px', color: '#6F6663', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600', margin: '0 0 16px 0' }}>Observaciones al comité</h3>
            <p style={{ fontSize: '14px', color: '#1F1A1B', lineHeight: '1.6', margin: '0' }}>{ev.observacionComite}</p>
          </div>
        )}
      </div>

      <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid #E4DFDA', display: 'flex', justifyContent: 'flex-start' }}>
        <button type="button" onClick={onVolver} className="btn-outline">Volver a la bandeja</button>
      </div>
    </div>
  )
}