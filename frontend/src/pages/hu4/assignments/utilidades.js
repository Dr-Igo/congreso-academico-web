// FUNCIONES AUXILIARES de la HU-4: fechas, búsquedas, conflictos y estadísticas.
// Funciones puras: reciben datos y devuelven un resultado, sin tocar la pantalla.

import { HOY, MAXIMO_REVISORES } from "./datos.js";

const DIAS_ACUMULADOS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

// "2026-10-20" → número de día (suficiente para comparar fechas del mismo periodo)
function numeroDeDia(fecha) {
  const partes = fecha.split("-");
  const anio = Number(partes[0]);
  const mes = Number(partes[1]);
  const dia = Number(partes[2]);
  return anio * 365 + DIAS_ACUMULADOS[mes - 1] + dia;
}

// Negativo = ya venció; positivo = días que faltan
export function diasHasta(fecha) {
  return numeroDeDia(fecha) - numeroDeDia(HOY);
}

// "2026-10-20" → "20/10/2026"
export function formatearFecha(fecha) {
  const partes = fecha.split("-");
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

export function plural(cantidad, uno, varios) {
  return cantidad === 1 ? `${cantidad} ${uno}` : `${cantidad} ${varios}`;
}

export function textoDias(cantidad) {
  return cantidad === 1 ? "1 día" : `${cantidad} días`;
}

export function buscarPorId(lista, id) {
  return lista.filter((elemento) => elemento.id === id)[0];
}

export function revisionesDe(revisiones, trabajoId) {
  return revisiones.filter((revision) => revision.trabajoId === trabajoId);
}

export function estaVencida(revision) {
  return revision.estado === "pendiente" && diasHasta(revision.fechaLimite) < 0;
}

// Ordena de menor a mayor fecha límite (ordenamiento por inserción)
export function ordenarPorFecha(lista) {
  const resultado = [];
  for (let i = 0; i < lista.length; i++) {
    let posicion = resultado.length;
    while (posicion > 0 && resultado[posicion - 1].fechaLimite > lista[i].fechaLimite) {
      posicion--;
    }
    resultado.splice(posicion, 0, lista[i]);
  }
  return resultado;
}

export function siguienteNumeroDeRevision(revisiones) {
  let maximo = 0;
  revisiones.forEach((revision) => {
    const numero = Number(revision.id.split("-")[1]);
    if (numero > maximo) {
      maximo = numero;
    }
  });
  return maximo + 1;
}

export function claseInsignia(estado) {
  if (estado === "Enviado") return "insignia insignia-enviado";
  if (estado === "En revisión") return "insignia insignia-revision";
  if (estado === "Aceptado") return "insignia insignia-aceptado";
  return "insignia insignia-rechazado";
}

// Tipo de conflicto de un revisor con un trabajo: "coautor", "institucion" o "ninguno"
export function tipoDeConflicto(revisor, trabajo) {
  if (trabajo.coautoresIds.includes(revisor.id)) {
    return "coautor";
  }
  if (revisor.institucion === trabajo.institucionAutor) {
    return "institucion";
  }
  return "ninguno";
}

export function etiquetaCoautor(revisor) {
  return revisor.genero === "F" ? "Coautora del trabajo" : "Coautor del trabajo";
}

// Un trabajo ya decidido o con el máximo de revisores no admite más asignaciones
export function motivoNoAsignable(trabajo, revisiones) {
  if (trabajo.estado === "Aceptado" || trabajo.estado === "Rechazado") {
    return "Trabajo con decisión: no admite nuevas asignaciones";
  }
  if (revisionesDe(revisiones, trabajo.id).length >= MAXIMO_REVISORES) {
    return `Ya tiene el máximo de ${MAXIMO_REVISORES} revisores`;
  }
  return "";
}

// Estadísticas de un revisor calculadas a partir de las revisiones
export function estadisticasDe(revisor, revisiones) {
  const suyas = revisiones.filter((revision) => revision.revisorId === revisor.id);
  return {
    asignadas: suyas.length,
    entregadas: suyas.filter((revision) => revision.estado === "entregada").length,
    vencidas: suyas.filter(estaVencida).length,
  };
}
