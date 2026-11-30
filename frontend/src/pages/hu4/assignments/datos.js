// DATOS DE EJEMPLO de la HU-4 (todo vive en el front, sin backend).
// Solo constantes y arreglos; ningún componente. Los demás archivos los importan.

export const HOY = "2026-10-12"; // fecha de referencia fija para calcular los días de retraso
export const CIERRE_ETAPA = "2026-10-20";
export const FECHA_CIERRE_RECEPCION = "2026-09-30";
export const BORRADORES_FUERA_DE_PROCESO = 2;
export const MINIMO_REVISORES = 2;
export const MAXIMO_REVISORES = 3;
export const POR_PAGINA = 8;
export const MAX_VISIBLES = 4; // revisores que muestra el modal de asignación

export const EJES = [
  "Ingeniería de software",
  "IA y datos",
  "Sostenibilidad y ciudad",
  "Salud y sociedad",
  "Economía y mercados",
  "Innovación y emprendimiento",
];
export const TIPOS = ["Artículo completo", "Resumen extendido", "Caso de estudio", "Póster"];
export const ESTADOS = ["Enviado", "En revisión", "Aceptado", "Rechazado"];

export const REVISORES = [
  { id: "R1", nombre: "Mg. Luis Ramírez Cárdenas", genero: "M", institucion: "Universidad de Lima", lineas: ["Ingeniería de software", "IA y datos"] },
  { id: "R2", nombre: "Mg. Carmen Effio Vargas", genero: "F", institucion: "Universidad de Lima", lineas: ["Ingeniería de software", "Sostenibilidad y ciudad"] },
  { id: "R3", nombre: "Ing. Jorge Palomino Ávila", genero: "M", institucion: "Universidad de Lima", lineas: ["Innovación y emprendimiento", "Ingeniería de software"] },
  { id: "R4", nombre: "Dra. Milagros Yupanqui Ríos", genero: "F", institucion: "Universidad de Lima", lineas: ["Salud y sociedad"] },
  { id: "R5", nombre: "Dr. Óscar Nakamura Trigoso", genero: "M", institucion: "Pontificia Universidad Católica", lineas: ["IA y datos", "Economía y mercados"] },
  { id: "R6", nombre: "Mg. Renzo Bustamante Loayza", genero: "M", institucion: "Universidad del Pacífico", lineas: ["Economía y mercados"] },
  { id: "R7", nombre: "Mg. Patricia Zegarra Coronado", genero: "F", institucion: "Universidad de Lima", lineas: ["Innovación y emprendimiento", "Salud y sociedad"] },
  { id: "R8", nombre: "Dr. Álvaro Ccahuana Pinto", genero: "M", institucion: "Universidad Nacional de Ingeniería", lineas: ["Sostenibilidad y ciudad"] },
  { id: "R9", nombre: "Dra. Lucía Paredes Vidal", genero: "F", institucion: "Universidad Peruana de Ciencias Aplicadas", lineas: ["Ingeniería de software", "Innovación y emprendimiento"] },
];

// coautoresIds: coautores que además son revisores → conflicto bloqueante.
// institucionAutor: institución del autor de correspondencia → conflicto con advertencia.
export const TRABAJOS_INICIALES = [
  { id: "T031", codigo: "TRB-2026-031", titulo: "Refactorización guiada por métricas de deuda técnica", eje: "Ingeniería de software", tipo: "Artículo completo", estado: "Enviado", autor: "Diego Quispe Mendoza", institucionAutor: "Universidad Nacional Mayor de San Marcos", coautoresIds: [] },
  { id: "T035", codigo: "TRB-2026-035", titulo: "Pruebas automatizadas en proyectos universitarios de software", eje: "Ingeniería de software", tipo: "Resumen extendido", estado: "Enviado", autor: "Camila Huamán Rojas", institucionAutor: "Universidad Peruana de Ciencias Aplicadas", coautoresIds: ["R2"] },
  { id: "T040", codigo: "TRB-2026-040", titulo: "Arquitectura de microservicios para un sistema de matrícula", eje: "Ingeniería de software", tipo: "Caso de estudio", estado: "Enviado", autor: "Renato Salas Vega", institucionAutor: "Universidad Nacional de Ingeniería", coautoresIds: ["R3"] },
  { id: "T042", codigo: "TRB-2026-042", titulo: "Predicción de deserción universitaria mediante aprendizaje supervisado", eje: "IA y datos", tipo: "Artículo completo", estado: "En revisión", autor: "Valeria Cárdenas León", institucionAutor: "Universidad Nacional de Ingeniería", coautoresIds: ["R4"] },
  { id: "T045", codigo: "TRB-2026-045", titulo: "Detección de fraude en pagos móviles con modelos de árboles", eje: "Economía y mercados", tipo: "Artículo completo", estado: "En revisión", autor: "Andrés Roca Linares", institucionAutor: "Pontificia Universidad Católica", coautoresIds: [] },
  { id: "T047", codigo: "TRB-2026-047", titulo: "Optimización de rutas de transporte público con datos abiertos", eje: "Sostenibilidad y ciudad", tipo: "Artículo completo", estado: "En revisión", autor: "Fiorella Medina Arce", institucionAutor: "Universidad de Lima", coautoresIds: [] },
  { id: "T049", codigo: "TRB-2026-049", titulo: "Chatbots de tutoría para cursos introductorios de programación", eje: "IA y datos", tipo: "Resumen extendido", estado: "En revisión", autor: "Sebastián Tello Huerta", institucionAutor: "Universidad del Pacífico", coautoresIds: [] },
  { id: "T051", codigo: "TRB-2026-051", titulo: "Evaluación del uso de agua reciclada en riego de áreas verdes del campus", eje: "Sostenibilidad y ciudad", tipo: "Resumen extendido", estado: "Aceptado", autor: "Daniela Ochoa Prado", institucionAutor: "Universidad Nacional de Ingeniería", coautoresIds: [] },
  { id: "T053", codigo: "TRB-2026-053", titulo: "Bienestar emocional y rendimiento académico en primeros ciclos", eje: "Salud y sociedad", tipo: "Póster", estado: "En revisión", autor: "Mariana Lazo Cueva", institucionAutor: "Universidad Peruana de Ciencias Aplicadas", coautoresIds: [] },
  { id: "T055", codigo: "TRB-2026-055", titulo: "Modelo de negocio para emprendimientos de base tecnológica universitarios", eje: "Innovación y emprendimiento", tipo: "Caso de estudio", estado: "En revisión", autor: "Joaquín Bazán Ruiz", institucionAutor: "Pontificia Universidad Católica", coautoresIds: [] },
  { id: "T057", codigo: "TRB-2026-057", titulo: "Tablero de indicadores para la gestión de residuos sólidos en Surco", eje: "Sostenibilidad y ciudad", tipo: "Caso de estudio", estado: "Rechazado", autor: "Gianella Paz Salinas", institucionAutor: "Universidad de Lima", coautoresIds: [] },
  { id: "T059", codigo: "TRB-2026-059", titulo: "Adopción de billeteras digitales entre estudiantes universitarios", eje: "Economía y mercados", tipo: "Artículo completo", estado: "En revisión", autor: "Lucero Vilca Ortega", institucionAutor: "Universidad San Ignacio de Loyola", coautoresIds: [] },
];

// 26 revisiones: 19 entregadas, 4 pendientes en plazo y 3 vencidas (respecto a HOY).
export const REVISIONES_INICIALES = [
  { id: "RV-1", trabajoId: "T042", revisorId: "R1", estado: "entregada", fechaLimite: "2026-10-09" },
  { id: "RV-2", trabajoId: "T042", revisorId: "R2", estado: "entregada", fechaLimite: "2026-10-10" },
  { id: "RV-3", trabajoId: "T042", revisorId: "R5", estado: "pendiente", fechaLimite: "2026-10-15" },
  { id: "RV-4", trabajoId: "T045", revisorId: "R3", estado: "pendiente", fechaLimite: "2026-10-08" },
  { id: "RV-5", trabajoId: "T045", revisorId: "R4", estado: "entregada", fechaLimite: "2026-10-09" },
  { id: "RV-6", trabajoId: "T045", revisorId: "R6", estado: "entregada", fechaLimite: "2026-10-09" },
  { id: "RV-7", trabajoId: "T047", revisorId: "R2", estado: "entregada", fechaLimite: "2026-10-08" },
  { id: "RV-8", trabajoId: "T047", revisorId: "R6", estado: "entregada", fechaLimite: "2026-10-09" },
  { id: "RV-9", trabajoId: "T047", revisorId: "R7", estado: "entregada", fechaLimite: "2026-10-10" },
  { id: "RV-10", trabajoId: "T049", revisorId: "R2", estado: "pendiente", fechaLimite: "2026-10-18" },
  { id: "RV-11", trabajoId: "T049", revisorId: "R1", estado: "entregada", fechaLimite: "2026-10-10" },
  { id: "RV-12", trabajoId: "T049", revisorId: "R7", estado: "entregada", fechaLimite: "2026-10-11" },
  { id: "RV-13", trabajoId: "T051", revisorId: "R1", estado: "entregada", fechaLimite: "2026-10-05" },
  { id: "RV-14", trabajoId: "T051", revisorId: "R2", estado: "entregada", fechaLimite: "2026-10-06" },
  { id: "RV-15", trabajoId: "T051", revisorId: "R4", estado: "entregada", fechaLimite: "2026-10-06" },
  { id: "RV-16", trabajoId: "T053", revisorId: "R7", estado: "pendiente", fechaLimite: "2026-10-09" },
  { id: "RV-17", trabajoId: "T053", revisorId: "R1", estado: "pendiente", fechaLimite: "2026-10-09" },
  { id: "RV-18", trabajoId: "T055", revisorId: "R6", estado: "pendiente", fechaLimite: "2026-10-20" },
  { id: "RV-19", trabajoId: "T055", revisorId: "R3", estado: "entregada", fechaLimite: "2026-10-11" },
  { id: "RV-20", trabajoId: "T055", revisorId: "R8", estado: "entregada", fechaLimite: "2026-10-11" },
  { id: "RV-21", trabajoId: "T057", revisorId: "R3", estado: "entregada", fechaLimite: "2026-10-04" },
  { id: "RV-22", trabajoId: "T057", revisorId: "R6", estado: "entregada", fechaLimite: "2026-10-05" },
  { id: "RV-23", trabajoId: "T057", revisorId: "R5", estado: "entregada", fechaLimite: "2026-10-05" },
  { id: "RV-24", trabajoId: "T059", revisorId: "R8", estado: "pendiente", fechaLimite: "2026-10-20" },
  { id: "RV-25", trabajoId: "T059", revisorId: "R4", estado: "entregada", fechaLimite: "2026-10-10" },
  { id: "RV-26", trabajoId: "T059", revisorId: "R5", estado: "entregada", fechaLimite: "2026-10-11" },
];
