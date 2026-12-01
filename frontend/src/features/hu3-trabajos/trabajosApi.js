
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

// Obtiene el token que utilizará HU-1 al iniciar sesión.
function obtenerToken() {
  return sessionStorage.getItem('congreso-api-token')
    || localStorage.getItem('congreso-api-token')
}

async function solicitar(ruta, metodo = 'GET', datos) {
  const token = obtenerToken()

  if (!token) {
    throw new Error('Inicie sesión para gestionar sus trabajos.')
  }

  const respuesta = await fetch(`${API_URL}/api/trabajos${ruta}`, {
    method: metodo,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(datos !== undefined && {
        'Content-Type': 'application/json',
      }),
    },
    ...(datos !== undefined && {
      body: JSON.stringify(datos),
    }),
  })

  const resultado = await respuesta.json().catch(() => null)

  if (!respuesta.ok) {
    throw new Error(resultado?.mensaje || 'No se pudo completar la operación.')
  }

  return resultado
}

// Obtener la edición vigente con sus ejes y tipos de trabajo.
export async function obtenerEdicionActual() {
  const respuesta = await fetch(`${API_URL}/api/ediciones/actual`)
  const datos = await respuesta.json()

  if (!respuesta.ok) {
    throw new Error(datos.mensaje || 'No se pudo cargar la edición.')
  }

  return datos
}

// Convierte un trabajo de PostgreSQL al formato de nuestra pantalla.
export function adaptarTrabajo(trabajo) {
  const estados = {
    borrador: 'Borrador',
    enviado: 'Enviado',
    revision: 'En revisión',
    aceptado: 'Aceptado',
    rechazado: 'Rechazado',
    retirado: 'Retirado',
  }

  const autor = trabajo.autor

  return {
    id: trabajo.codigo,
    dbId: trabajo.id,
    title: trabajo.titulo,
    type: trabajo.tipo?.nombre || '',
    axis: trabajo.eje?.nombre || '',
    abstract: trabajo.resumen,
    keywords: trabajo.palabrasClave
      .split(',')
      .map(palabra => palabra.trim())
      .filter(Boolean),
    url: trabajo.enlaceDocumento,
    status: estados[trabajo.estado] || trabajo.estado,
    created: new Date(trabajo.createdAt).toLocaleDateString('es-PE'),
    savedAt: new Date(trabajo.updatedAt).toLocaleString('es-PE'),
    authors: [
      {
        name: `${autor.nombres} ${autor.apellidos}`,
        email: autor.correo,
        institution: autor.institucion,
        corresponding: true,
      },
      ...trabajo.coautores.map(coautor => ({
        name: coautor.nombre,
        email: coautor.correo,
        institution: coautor.institucion,
        corresponding: false,
      })),
    ],
    score: null,
    scores: [],
    feedback: [],
  }
}

// Convierte el formulario a los campos que espera nuestro backend.
export function prepararTrabajo(form, coautores, edicion) {
  const eje = edicion.ejes.find(e => e.nombre === form.axis)
  const tipo = edicion.tipos.find(t => t.nombre === form.type)

  if (!eje || !tipo) {
    throw new Error('Seleccione un eje y un tipo de trabajo válidos.')
  }

  return {
    titulo: form.title,
    resumen: form.abstract,
    ejeId: eje.id,
    tipoId: tipo.id,
    palabrasClave: form.keywords.join(', '),
    enlaceDocumento: form.url,
    coautores: coautores.slice(1).map(coautor => ({
      nombre: coautor.name,
      correo: coautor.email,
      institucion: coautor.institution,
    })),
  }
}


export const listarTrabajos = () => solicitar('')
export const obtenerTrabajo = (id) => solicitar(`/${id}`)
export const crearTrabajo = (datos) => solicitar('', 'POST', datos)
export const editarTrabajo = (id, datos) => solicitar(`/${id}`, 'PUT', datos)
export const enviarTrabajo = (id) => solicitar(`/${id}/enviar`, 'PATCH')
export const retirarTrabajo = (id) => solicitar(`/${id}/retirar`, 'PATCH')
