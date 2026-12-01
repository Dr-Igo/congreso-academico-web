// Todas las llamadas al API de la HU-2 están en este archivo.
// Las pantallas no usan fetch directamente: llaman a estas funciones.

// La dirección del API viene del archivo .env (VITE_API_URL).
// Si no existe, se usa el API local.
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000"

// Función general: hace la petición y devuelve los datos en JSON.
// Si el API responde con error, lanza el mensaje que mandó el API.
async function pedir(ruta, metodo = "GET", cuerpo = null) {
  const opciones = { method: metodo, headers: { "Content-Type": "application/json" } }
  if (cuerpo) opciones.body = JSON.stringify(cuerpo)

  const respuesta = await fetch(API_URL + "/api" + ruta, opciones)

  if (respuesta.status === 204) return null // 204 = se borró y no hay nada que devolver

  const datos = await respuesta.json()
  if (!respuesta.ok) {
    throw new Error(datos.mensaje ?? "No se pudo completar la operación.")
  }
  return datos
}

// ---------- Conversiones entre lo que manda el API y lo que usan las pantallas ----------

// El API guarda las fechas en columnas separadas; la pantalla las usa agrupadas por etapa
export function aFechas(edicion) {
  return {
    recepcion: { fecha: edicion.recepcionFecha ?? "", hora: edicion.recepcionHora ?? "" },
    revision: { fecha: edicion.revisionFecha ?? "", hora: edicion.revisionHora ?? "" },
    publicacion: { fecha: edicion.publicacionFecha ?? "", hora: edicion.publicacionHora ?? "" },
  }
}

// El año llega como número; el formulario lo trabaja como texto
export function aDatosGenerales(edicion) {
  return {
    nombre: edicion.nombre,
    anio: String(edicion.anio),
    sede: edicion.sede,
    descripcion: edicion.descripcion,
  }
}

// ---------- Edición ----------
export const obtenerEdicionActual = () => pedir("/ediciones/actual")
export const guardarDatosEdicion = (id, datos) => pedir("/ediciones/" + id, "PUT", datos)
export const guardarFechas = (id, fechas) => pedir("/ediciones/" + id + "/fechas", "PUT", fechas)
// Números reales de la edición: trabajos recibidos, borradores, enviados, revisores y trabajos por eje
export const obtenerActividad = (id) => pedir("/ediciones/" + id + "/actividad")
export const cerrarRecepcion = (id) => pedir("/ediciones/" + id + "/estado", "PATCH", { estado: "revision" })

// ---------- Formatos (lista del desplegable) ----------
export const obtenerFormatos = () => pedir("/formatos")

// ---------- Ejes temáticos ----------
export const crearEje = (edicionId, datos) => pedir("/ejes", "POST", { ...datos, edicionId })
export const actualizarEje = (id, datos) => pedir("/ejes/" + id, "PUT", datos)
export const eliminarEje = (id) => pedir("/ejes/" + id, "DELETE")

// ---------- Tipos de trabajo ----------
export const crearTipo = (edicionId, datos) => pedir("/tipos-trabajo", "POST", { ...datos, edicionId })
export const actualizarTipo = (id, datos) => pedir("/tipos-trabajo/" + id, "PUT", datos)
export const eliminarTipo = (id) => pedir("/tipos-trabajo/" + id, "DELETE")

// ---------- Criterios de evaluación ----------
export const crearCriterio = (edicionId, datos) => pedir("/criterios", "POST", { ...datos, edicionId })
export const actualizarCriterio = (id, datos) => pedir("/criterios/" + id, "PUT", datos)
export const eliminarCriterio = (id) => pedir("/criterios/" + id, "DELETE")
