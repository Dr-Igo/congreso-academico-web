import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './BandejaRevisor.css'
import { FormularioEvaluacion } from './FormularioEvaluacion'
import { FormularioEvaluacionLectura } from './FormularioEvaluacionLectura'
import { obtenerMiBandeja } from './servicio'

function TarjetaTrabajo({ trabajo, onEvaluar }) {
  let badgeClass = ''
  let fechaClass = ''
  let botonClass = ''
  let textoBoton = ''

  if (trabajo.categoria === 'pendientes') {
    badgeClass = 'estado-pendiente'
    fechaClass = 'fecha-pendiente'
    botonClass = 'btn-evaluar-primary'
    textoBoton = trabajo.evaluacion?.estado === 'borrador' ? 'Continuar evaluación' : 'Evaluar'
  } else if (trabajo.categoria === 'vencidas') {
    badgeClass = 'estado-vencida'
    fechaClass = 'fecha-vencida'
    botonClass = 'btn-evaluar-danger'
    textoBoton = 'Evaluar ahora'
  } else if (trabajo.categoria === 'entregadas') {
    badgeClass = 'estado-entregada'
    fechaClass = 'fecha-entregada'
    botonClass = 'btn-evaluar-text'
    textoBoton = 'Ver evaluación'
  }

  return (
    <div className="tarjeta">
      <div className="tarjeta-header">
        <span className="tarjeta-codigo">{trabajo.codigo}</span>
        <span className={`badge-estado ${badgeClass}`}>
          {trabajo.estado}
        </span>
      </div>

      <h2 className="tarjeta-titulo">{trabajo.titulo}</h2>

      <div className="tarjeta-etiquetas">
        <span className="etiqueta-tema">{trabajo.tema}</span>
        <span className="etiqueta-tipo">{trabajo.tipo}</span>
      </div>

      <div className="tarjeta-footer">
        <span className={fechaClass}>{trabajo.fecha}</span>
        <button
          type="button"
          className={botonClass}
          onClick={() => onEvaluar(trabajo)}
        >
          {textoBoton}
        </button>
      </div>
    </div>
  )
}

export function BandejaRevisor() {
  const navigate = useNavigate()
  const [filtro, setFiltro] = useState('todas')
  const [trabajos, setTrabajos] = useState([])
  const [cierreRevision, setCierreRevision] = useState('')
  const [trabajoAEvaluar, setTrabajoAEvaluar] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const cargarBandeja = async () => {
    try {
      setCargando(true)
      setError('')
      const datos = await obtenerMiBandeja()
      setTrabajos(datos.trabajos ?? [])
      setCierreRevision(datos.cierreRevision ?? '')
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargarBandeja()
  }, [])

  const conteos = useMemo(
    () => ({
      todas: trabajos.length,
      pendientes: trabajos.filter((t) => t.categoria === 'pendientes').length,
      entregadas: trabajos.filter((t) => t.categoria === 'entregadas').length,
      vencidas: trabajos.filter((t) => t.categoria === 'vencidas').length,
    }),
    [trabajos]
  )

  const trabajosVisibles = useMemo(
    () =>
      filtro === 'todas'
        ? trabajos
        : trabajos.filter((t) => t.categoria === filtro),
    [filtro, trabajos]
  )

  const manejarGuardadoDeEvaluacion = async () => {
    setTrabajoAEvaluar(null)
    await cargarBandeja()
  }

  if (cargando) {
    return (
      <div className="bandeja-contenedor">
        <p style={{ color: '#6F6663', fontSize: '15px' }}>Cargando bandeja de revisión...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bandeja-contenedor">
        <p style={{ color: '#B42318', fontSize: '15px', marginBottom: '12px' }}>{error}</p>
        <button type="button" className="btn-evaluar-primary" onClick={cargarBandeja}>
          Reintentar
        </button>
      </div>
    )
  }

  if (trabajos.length === 0) {
    return (
      <div className="bandeja-contenedor">
        <div className="cabecera-bandeja">
          <div>
            <h1 style={{ fontSize: '28px', marginBottom: '8px', fontFamily: '"Source Serif 4", serif' }}>
              Mi bandeja de revisión
            </h1>
            <p style={{ color: '#6F6663', fontSize: '15px' }}>
              Sin trabajos asignados por ahora
            </p>
          </div>
        </div>

        <div className="tarjeta-vacia-contenedor">
          <div className="check-box" aria-hidden="true">✓</div>
          <h2>No tiene revisiones asignadas</h2>
          <p>
            El comité asigna los trabajos cuando cierra la recepción.<br />
            Mantenga sus líneas de interés actualizadas para recibir trabajos afines.
          </p>
          <button
            type="button"
            className="btn-actualizar-lineas"
            onClick={() => navigate('/mi-cuenta')}
          >
            Actualizar mis líneas de interés
          </button>
        </div>
      </div>
    )
  }

  if (trabajoAEvaluar) {
    if (trabajoAEvaluar.categoria === 'entregadas') {
      return (
        <FormularioEvaluacionLectura
          trabajo={trabajoAEvaluar}
          onVolver={() => setTrabajoAEvaluar(null)}
        />
      )
    }
    return (
      <FormularioEvaluacion
        trabajo={trabajoAEvaluar}
        onCancelar={() => setTrabajoAEvaluar(null)}
        onGuardar={manejarGuardadoDeEvaluacion}
      />
    )
  }

  const filtros = [
    { id: 'todas', texto: 'Todas' },
    { id: 'pendientes', texto: 'Pendientes' },
    { id: 'entregadas', texto: 'Entregadas' },
    { id: 'vencidas', texto: 'Vencidas' },
  ]

  return (
    <div className="bandeja-contenedor">
      <div className="cabecera-bandeja">
        <div>
          <h1 style={{ fontSize: '28px', marginBottom: '8px', fontFamily: '"Source Serif 4", serif' }}>
            Mi bandeja de revisión
          </h1>
          <p style={{ color: '#6F6663', fontSize: '15px' }}>
            {trabajos.length} trabajos asignados
            {cierreRevision ? ` · la etapa de revisión cierra el ${cierreRevision}` : ''}
          </p>
        </div>
        <div className="cajas-resumen">
          <div className="caja-estadistica-pendientes">
            <span className="caja-texto-pendientes">Pendientes</span>
            <span className="caja-numero-pendientes">{conteos.pendientes + conteos.vencidas}</span>
          </div>
          <div className="caja-estadistica-entregadas">
            <span className="caja-texto-entregadas">Entregadas</span>
            <span className="caja-numero-entregadas">{conteos.entregadas}</span>
          </div>
        </div>
      </div>

      <div className="filtros-barra">
        {filtros.map((item) => (
          <button
            type="button"
            key={item.id}
            className={`filtro-btn ${filtro === item.id ? 'activo' : ''}`}
            onClick={() => setFiltro(item.id)}
          >
            {item.texto} · {conteos[item.id]}
          </button>
        ))}
      </div>

      <div className="grid-tarjetas">
        {trabajosVisibles.map((trabajo) => (
          <TarjetaTrabajo
            key={trabajo.asignacionId}
            trabajo={trabajo}
            onEvaluar={setTrabajoAEvaluar}
          />
        ))}

        {trabajosVisibles.length === 0 && (
          <p
            style={{
              gridColumn: '1 / -1',
              padding: '24px',
              textAlign: 'center',
              border: '1px solid #E4DFDA',
              color: '#6F6663',
            }}
          >
            No hay trabajos en esta categoría.
          </p>
        )}
      </div>
    </div>
  )
}