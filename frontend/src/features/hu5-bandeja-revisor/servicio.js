import { api } from '../../lib/api'

export function obtenerMiBandeja() {
  return api('/revisiones/mi-bandeja')
}

export function guardarEvaluacion(asignacionId, payload) {
  return api(`/revisiones/${asignacionId}/evaluacion`, {
    method: 'POST',
    body: payload,
  })
}

export function obtenerConsolidado(trabajoId) {
  return api(`/revisiones/consolidado/${trabajoId}`)
}

export function registrarDictamen(trabajoId, payload) {
  return api(`/revisiones/consolidado/${trabajoId}/dictamen`, {
    method: 'POST',
    body: payload,
  })
}