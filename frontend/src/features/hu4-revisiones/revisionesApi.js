// HU-4 · Llamadas al API de asignación de revisiones y adaptadores de datos.
// Usa el helper api() de lib/api.js, que agrega el token del comité y la URL base.
import { api } from "../../lib/api.js";

/* ---------------- Llamadas al API ---------------- */

// Edición vigente (pública): trae los ejes y tipos para los filtros.
export const obtenerEdicion = () => api("/ediciones/actual", { auth: false });

// Lista de revisores (HU-1). Devuelve id, nombre, correo, institución y ejes de interés.
export const listarRevisores = () => api("/usuarios?rol=revisor");

// Trabajos que el comité puede asignar (enviados o en revisión), con autor y coautores.
export const listarTrabajosParaAsignar = () => api("/revisiones/trabajos");

// Todas las revisiones (asignaciones) para la vista de seguimiento.
export const listarRevisiones = () => api("/revisiones");

// Asigna revisores a un trabajo.
export const asignarRevisores = (datos) => api("/revisiones", { method: "POST", body: datos });

// Reasigna una revisión a otro revisor.
export const reasignarRevision = (id, datos) =>
  api(`/revisiones/${id}/reasignar`, { method: "PATCH", body: datos });

// Retira al revisor de una revisión.
export const retirarRevision = (id, datos) =>
  api(`/revisiones/${id}/retirar`, { method: "PATCH", body: datos });

/* ---------------- Adaptadores (del formato del API al de la pantalla) ---------------- */

function norm(texto) {
  return (texto ?? "").trim().toLowerCase();
}

// Estados del trabajo del backend (minúsculas) a las etiquetas de la pantalla.
const ESTADO_TRABAJO = {
  enviado: "Enviado",
  en_revision: "En revisión",
  aceptado: "Aceptado",
  rechazado: "Rechazado",
  borrador: "Borrador",
  retirado: "Retirado",
};

// Revisor del API -> { id, nombre, correo, genero, institucion, lineas:[nombreEje] }
export function adaptarRevisor(revisor, ejePorId) {
  return {
    id: revisor.id,
    nombre: revisor.nombre,
    correo: revisor.correo,
    institucion: revisor.institucion,
    // Solo para el texto "Coautor/Coautora"; se deduce del título del nombre.
    genero: /(^|\s)(dra\.|sra\.|srta\.)/i.test(revisor.nombre) ? "F" : "M",
    lineas: (revisor.intereses || []).map((id) => ejePorId[id]).filter(Boolean),
  };
}

// Trabajo del API -> formato que ya usa la pantalla.
// coautoresIds: ids de los revisores que son el autor o un coautor (comparando por correo),
// para que la detección de conflicto de coautoría funcione igual que antes.
export function adaptarTrabajo(trabajo, revisores) {
  const correosEnConflicto = [norm(trabajo.autor.correo)];
  (trabajo.coautores || []).forEach((c) => correosEnConflicto.push(norm(c.correo)));
  const coautoresIds = revisores
    .filter((r) => correosEnConflicto.includes(norm(r.correo)))
    .map((r) => r.id);

  return {
    id: trabajo.id,
    codigo: trabajo.codigo,
    titulo: trabajo.titulo,
    eje: trabajo.eje?.nombre || "",
    tipo: trabajo.tipo?.nombre || "",
    estado: ESTADO_TRABAJO[trabajo.estado] || trabajo.estado,
    autor: `${trabajo.autor.nombres} ${trabajo.autor.apellidos}`,
    institucionAutor: trabajo.autor.institucion,
    coautoresIds,
  };
}

// Revisión del API -> { id, trabajoId, revisorId, estado, fechaLimite }
export function adaptarRevision(revision) {
  return {
    id: revision.id,
    trabajoId: revision.trabajoId,
    revisorId: revision.revisorId,
    estado: revision.estado,
    fechaLimite: revision.fechaLimite,
  };
}
