import { getSession } from '../../lib/auth'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

async function pedir(ruta, metodo = 'GET', cuerpo = null) {
  const token = getSession()?.token ?? ''

  const opciones = {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  }

  if (cuerpo) opciones.body = JSON.stringify(cuerpo)

  const respuesta = await fetch(`${API_URL}/api${ruta}`, opciones)

  if (respuesta.status === 204) return null

  const datos = await respuesta.json()
  if (!respuesta.ok) {
    throw new Error(datos.mensaje ?? 'No se pudo completar la operación.')
  }
  return datos
}

export const obtenerMiBandeja = () => pedir('/revisiones/mi-bandeja')

export const guardarEvaluacion = (asignacionId, payload) =>
  pedir(`/revisiones/${asignacionId}/evaluacion`, 'POST', payload)

export const obtenerConsolidado = (trabajoId) =>
  pedir(`/revisiones/consolidado/${trabajoId}`)

export const registrarDictamen = (trabajoId, payload) =>
  pedir(`/revisiones/consolidado/${trabajoId}/dictamen`, 'POST', payload)