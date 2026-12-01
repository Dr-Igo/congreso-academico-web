import { useCallback, useEffect, useState } from "react"
import "./ConfiguracionPage.css"
import {
  obtenerEdicionActual,
  obtenerFormatos,
  obtenerActividad,
  aDatosGenerales,
  aFechas,
} from "./servicio"
import PestanaEdicion from "./pestanas/PestanaEdicion"
import PestanaEjes from "./pestanas/PestanaEjes"
import PestanaTipos from "./pestanas/PestanaTipos"
import PestanaFechas from "./pestanas/PestanaFechas"
import PestanaCriterios from "./pestanas/PestanaCriterios"

export default function ConfiguracionPage() {
  // Los datos viven aquí, para que el resumen de "Edición" vea lo que cambian las otras pestañas.
  // Empiezan vacíos y se llenan con lo que responde el API.
  const [activa, setActiva] = useState("edicion")
  const [edicionId, setEdicionId] = useState(null)
  const [edicion, setEdicion] = useState(null)
  const [ejes, setEjes] = useState([])
  const [tipos, setTipos] = useState([])
  const [fechas, setFechas] = useState(null)
  const [criterios, setCriterios] = useState([])
  const [formatos, setFormatos] = useState([])
  // Números reales de la base: trabajos (HU-3) y revisores (HU-1)
  const [actividad, setActividad] = useState({
    trabajosRecibidos: 0, borradores: 0, enviados: 0, revisores: 0, trabajosPorEje: {},
  })
  const [estado, setEstado] = useState("abierta") // "abierta" o "revision"
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState("")
  const [mensaje, setMensaje] = useState(null) // { texto, error }

  // Se ejecuta una sola vez, cuando se abre la página: pide los datos al API
  useEffect(() => {
    async function cargar() {
      try {
        const [datos, listaFormatos] = await Promise.all([obtenerEdicionActual(), obtenerFormatos()])
        setEdicionId(datos.id)
        setEdicion(aDatosGenerales(datos))
        setEjes(datos.ejes)
        setTipos(datos.tipos)
        setFechas(aFechas(datos))
        setCriterios(datos.criterios)
        setEstado(datos.estado)
        setFormatos(listaFormatos.map((f) => f.nombre))
        setActividad(await obtenerActividad(datos.id))
      } catch (error) {
        setErrorCarga("No se pudo cargar la configuración: " + error.message)
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [])

  // Vuelve a pedir los números reales (por ejemplo, después de borrar un eje)
  const recargarActividad = useCallback(async () => {
    if (!edicionId) return
    try {
      setActividad(await obtenerActividad(edicionId))
    } catch {
      // Si falla, se quedan los números anteriores
    }
  }, [edicionId])

  // Muestra un aviso abajo durante 3 segundos (rojo si es un error)
  function avisar(texto, esError = false) {
    setMensaje({ texto, error: esError })
    setTimeout(() => setMensaje(null), 3000)
  }

  if (cargando) {
    return <div className="cfg"><p className="cfg-cargando">Cargando la configuración...</p></div>
  }
  if (errorCarga) {
    return <div className="cfg"><p className="cfg-cargando">{errorCarga}</p></div>
  }

  const comunes = { activa, onCambiar: setActiva, avisar, edicionId, actividad, recargarActividad }

  return (
    <div className="cfg">
      {activa === "edicion" && (
        <PestanaEdicion
          {...comunes}
          edicion={edicion}
          setEdicion={setEdicion}
          ejes={ejes}
          tipos={tipos}
          fechas={fechas}
          criterios={criterios}
          estado={estado}
          setEstado={setEstado}
        />
      )}
      {activa === "ejes" && <PestanaEjes {...comunes} ejes={ejes} setEjes={setEjes} />}
      {activa === "tipos" && (
        <PestanaTipos {...comunes} tipos={tipos} setTipos={setTipos} formatos={formatos} />
      )}
      {activa === "fechas" && <PestanaFechas {...comunes} fechas={fechas} setFechas={setFechas} />}
      {activa === "criterios" && (
        <PestanaCriterios {...comunes} criterios={criterios} setCriterios={setCriterios} />
      )}

      {mensaje && (
        <div className={"cfg-toast" + (mensaje.error ? " cfg-toast-error" : "")}>{mensaje.texto}</div>
      )}
    </div>
  )
}
