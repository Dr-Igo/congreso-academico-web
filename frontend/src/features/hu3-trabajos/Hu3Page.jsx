
import { useEffect, useState } from 'react'
import { AlertTriangle, ArrowLeft, Clock3 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import {
  crearCoautorVacio,
  crearFormularioVacio,
} from './datos'

import {
  listarTrabajos,
  obtenerTrabajo,
  crearTrabajo,
  editarTrabajo,
  enviarTrabajo,
  retirarTrabajo,
  obtenerEdicionActual,
  adaptarTrabajo,
  prepararTrabajo,
} from './trabajosApi'

import DetalleTrabajo from './componentes/DetalleTrabajo'
import ListaTrabajos from './componentes/ListaTrabajos'
import MiPresentacion from './componentes/MiPresentacion'
import ModalConfirmacion from './componentes/ModalConfirmacion'
import Notificacion from './componentes/Notificacion'
import PasoCoautores from './componentes/PasoCoautores'
import PasoDatosGenerales from './componentes/PasoDatosGenerales'
import PasoRevision from './componentes/PasoRevision'

import './hu3.css'

// Comprueba el plazo de recepción utilizando la hora de Perú.
function recepcionAbierta(edicion) {
  if (!edicion || edicion.estado !== 'abierta') return false
  if (!edicion.recepcionFecha || !edicion.recepcionHora) return false

  const ahora = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date()).replace(' ', 'T')

  const limite = edicion.recepcionFecha + 'T' + edicion.recepcionHora

  return ahora <= limite
}

// Consulta el usuario autenticado usando el token de HU-1.
async function cargarMiPerfil() {
  const token =
    sessionStorage.getItem('congreso-api-token') ||
    localStorage.getItem('congreso-api-token')

  if (!token) {
    throw new Error(
      'Necesitas iniciar sesión con una cuenta conectada a la API.'
    )
  }

  const base = (
    import.meta.env.VITE_API_URL || 'http://localhost:3000'
  ).replace(/\/+$/, '')

  const respuesta = await fetch(`${base}/api/mi-cuenta`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const datos = await respuesta.json().catch(() => null)

  if (!respuesta.ok) {
    throw new Error(
      datos?.mensaje || 'No se pudo consultar tu cuenta.'
    )
  }

  return datos
}

function crearAutorPrincipal(perfil) {
  return {
    name: perfil.name,
    email: perfil.email,
    institution: perfil.institution,
    corresponding: true,
  }
}

function obtenerNombrePaso(step) {
  if (step === 1) return 'Datos generales'
  if (step === 2) return 'Coautores'
  return 'Confirmación del envío'
}

function IndicadorPasos({ step }) {
  return (
    <div className="hu3-pasos">
      <div
        className={
          step >= 1
            ? 'hu3-paso hu3-paso--activo'
            : 'hu3-paso'
        }
      >
        <span>1</span>
        <div>
          <strong>Datos generales</strong>
          <small>Título, eje y resumen</small>
        </div>
      </div>

      <div className="hu3-paso-linea" />

      <div
        className={
          step >= 2
            ? 'hu3-paso hu3-paso--activo'
            : 'hu3-paso'
        }
      >
        <span>2</span>
        <div>
          <strong>Coautores</strong>
          <small>Autores y correspondencia</small>
        </div>
      </div>

      <div className="hu3-paso-linea" />

      <div
        className={
          step >= 3
            ? 'hu3-paso hu3-paso--activo'
            : 'hu3-paso'
        }
      >
        <span>3</span>
        <div>
          <strong>Revisión final</strong>
          <small>Verifica y envía</small>
        </div>
      </div>
    </div>
  )
}

function Hu3Page({ initialView = 'list' }) {
  const navigate = useNavigate()

  // 1. ESTADOS PRINCIPALES
  const [works, setWorks] = useState([])
  const [edicion, setEdicion] = useState(null)
  const [perfil, setPerfil] = useState(null)

  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)

  const [view, setView] = useState(initialView)
  const [step, setStep] = useState(1)

  const [editingId, setEditingId] = useState(null)
  const [selectedId, setSelectedId] = useState(null)

  const [filter, setFilter] = useState('Todos')
  const [query, setQuery] = useState('')

  const [form, setForm] = useState(crearFormularioVacio)
  const [errors, setErrors] = useState({})

  const [coauthors, setCoauthors] = useState([])
  const [newAuthor, setNewAuthor] = useState(crearCoautorVacio)
  const [correspondingEmail, setCorrespondingEmail] = useState('')

  const [notification, setNotification] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const abierta = recepcionAbierta(edicion)

  // 2. CARGAR DATOS DESDE POSTGRESQL
  useEffect(() => {
    let activo = true

    async function cargarDatos() {
      setCargando(true)

      try {
        const [edicionActual, trabajos, usuario] = await Promise.all([
          obtenerEdicionActual(),
          listarTrabajos(),
          cargarMiPerfil(),
        ])

        if (!activo) return

        const autor = crearAutorPrincipal(usuario)

        setEdicion(edicionActual)
        setPerfil(usuario)

        setWorks(
          trabajos.map((trabajo) => ({
            ...adaptarTrabajo(trabajo),
            esAutor: trabajo.autorId === usuario.id,
          }))
        )

        setCoauthors([autor])
        setCorrespondingEmail(autor.email)
      } catch (error) {
        if (activo) {
          setNotification({
            type: 'warning',
            text: error.message,
          })
        }
      } finally {
        if (activo) setCargando(false)
      }
    }

    cargarDatos()

    return () => {
      activo = false
    }
  }, [])

  // Oculta las notificaciones después de unos segundos.
  useEffect(() => {
    if (!notification) return

    const timer = setTimeout(() => {
      setNotification(null)
    }, 3800)

    return () => clearTimeout(timer)
  }, [notification])

  // 3. DATOS PARA MOSTRAR EN PANTALLA
  const selectedWork = works.find(
    (work) => work.id === selectedId
  )

  const filteredWorks = works.filter((work) => {
    const matchesStatus =
      filter === 'Todos' || work.status === filter

    const searchText =
      `${work.title} ${work.id} ${work.axis}`.toLowerCase()

    const matchesSearch =
      searchText.includes(query.toLowerCase())

    return matchesStatus && matchesSearch
  })

  const fechaLimite = edicion?.recepcionFecha
    ? edicion.recepcionFecha.split('-').reverse().join('/')
    : 'Sin configurar'

  const horaLimite = edicion?.recepcionHora || ''

  const diasRestantes = edicion?.recepcionFecha && edicion?.recepcionHora
    ? Math.max(
        0,
        Math.ceil(
          (
            new Date(
              `${edicion.recepcionFecha}T${edicion.recepcionHora}:00-05:00`
            ).getTime() - Date.now()
          ) / 86400000
        )
      )
    : 0

  // 4. NAVEGACIÓN
  function goToList() {
    setView('list')
    setErrors({})
  }

  function returnToList() {
    if (initialView === 'form') {
      navigate('/mis-trabajos')
      return
    }

    goToList()
  }

  function startNewWork() {
    if (!abierta) {
      setNotification({
        type: 'warning',
        text: 'La recepción de trabajos está cerrada.',
      })
      return
    }

    if (!perfil) {
      setNotification({
        type: 'warning',
        text: 'Inicia sesión con una cuenta de autor.',
      })
      return
    }

    navigate('/nuevo-trabajo')
  }

  function showWorkDetail(work) {
    setSelectedId(work.id)
    setView('detail')
  }

  // 5. FORMULARIO
  function updateFormField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))

    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }))
  }

  function changeWorkType(type) {
    updateFormField('type', type)
  }

  function validateGeneralData() {
    const nextErrors = {}

    if (!form.title.trim()) {
      nextErrors.title = 'Ingrese el título del trabajo.'
    }

    if (!form.axis) {
      nextErrors.axis = 'Seleccione un eje temático.'
    }

    if (!form.abstract.trim()) {
      nextErrors.abstract = 'Ingrese el resumen del trabajo.'
    } else if (form.abstract.length > 1500) {
      nextErrors.abstract =
        'El resumen no puede superar los 1 500 caracteres.'
    }

    if (form.keywords.length < 3) {
      nextErrors.keywords = 'Agregue al menos 3 palabras clave.'
    } else if (form.keywords.length > 8) {
      nextErrors.keywords = 'Puede registrar hasta 8 palabras clave.'
    }

    if (!form.url.trim().startsWith('https://')) {
      nextErrors.url =
        'Ingrese una URL completa que empiece con https://'
    }

    setErrors(nextErrors)

    return Object.keys(nextErrors).length === 0
  }

  function continueToCoauthors() {
    if (validateGeneralData()) {
      setErrors({})
      setStep(2)
    }
  }

  // 6. PALABRAS CLAVE
  function changeKeywordInput(value) {
    setForm((current) => ({
      ...current,
      keywordInput: value,
    }))
  }

  function addKeyword() {
    const keyword = form.keywordInput.trim()

    if (!keyword) return

    const repeated = form.keywords.some(
      (item) => item.toLowerCase() === keyword.toLowerCase()
    )

    if (repeated) {
      setErrors((current) => ({
        ...current,
        keywords: 'Esa palabra clave ya existe.',
      }))
      return
    }

    if (form.keywords.length >= 8) {
      setErrors((current) => ({
        ...current,
        keywords: 'Puede registrar hasta 8 palabras clave.',
      }))
      return
    }

    setForm((current) => ({
      ...current,
      keywords: [...current.keywords, keyword],
      keywordInput: '',
    }))

    setErrors((current) => ({
      ...current,
      keywords: undefined,
    }))
  }

  function removeKeyword(keyword) {
    setForm((current) => ({
      ...current,
      keywords: current.keywords.filter(
        (item) => item !== keyword
      ),
    }))
  }

  // 7. COAUTORES
  function changeNewAuthor(field, value) {
    setNewAuthor((current) => ({
      ...current,
      [field]: value,
    }))

    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }))
  }

  function addCoauthor() {
    const nextErrors = {}
    const email = newAuthor.email.trim()

    // El máximo se obtiene de HU-2.
    const tipoActual = edicion?.tipos.find(
      (tipo) => tipo.nombre === form.type
    )

    const maximumCoauthors =
      tipoActual?.maxCoautores ?? 0

    if (!newAuthor.name.trim()) {
      nextErrors.name = 'Ingrese el nombre completo.'
    }

    if (!email.includes('@') || !email.includes('.')) {
      nextErrors.email = 'Ingrese un correo válido.'
    }

    if (!newAuthor.institution.trim()) {
      nextErrors.institution = 'Ingrese la institución.'
    }

    const repeatedEmail = coauthors.some(
      (author) =>
        author.email.toLowerCase() === email.toLowerCase()
    )

    if (repeatedEmail) {
      nextErrors.email =
        'Este correo ya figura entre los autores.'
    }

    if (coauthors.length - 1 >= maximumCoauthors) {
      nextErrors.name =
        `Este tipo admite hasta ${maximumCoauthors} coautores.`
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const author = {
      name: newAuthor.name.trim(),
      email,
      institution: newAuthor.institution.trim(),
      corresponding: false,
    }

    setCoauthors((current) => [...current, author])
    setNewAuthor(crearCoautorVacio())
    setErrors({})
  }

  function removeCoauthor(email) {
    setCoauthors((current) =>
      current.filter((author) => author.email !== email)
    )

    if (correspondingEmail === email) {
      setCorrespondingEmail(perfil?.email || '')
    }
  }

  // 8. EDITAR TRABAJOS
  function startEdit(work) {
    if (!abierta) {
      setNotification({
        type: 'warning',
        text: 'La recepción está cerrada. El trabajo está en modo lectura.',
      })
      return false
    }

    if (!work.esAutor) {
      setNotification({
        type: 'warning',
        text: 'Solo el autor principal puede editar el trabajo.',
      })
      return false
    }

    if (!['Borrador', 'Enviado'].includes(work.status)) {
      setNotification({
        type: 'warning',
        text: 'Este trabajo ya no se puede editar.',
      })
      return false
    }

    setEditingId(work.id)

    setForm({
      title: work.title,
      type: work.type,
      axis: work.axis,
      abstract: work.abstract,
      keywords: [...work.keywords],
      keywordInput: '',
      url: work.url,
    })

    setCoauthors(work.authors.map((author) => ({ ...author })))

    const correspondingAuthor = work.authors.find(
      (author) => author.corresponding
    )

    setCorrespondingEmail(
      correspondingAuthor?.email || perfil?.email || ''
    )

    setNewAuthor(crearCoautorVacio())
    setErrors({})
    setStep(1)
    setView('form')

    return true
  }

  function prepareDraftToSend(work) {
    if (startEdit(work)) {
      setStep(3)
    }
  }

  // 9. GUARDAR Y ENVIAR A POSTGRESQL
  async function saveWork(sendToCommittee) {
    if (guardando) return

    if (!abierta) {
      setNotification({
        type: 'warning',
        text: 'La recepción de trabajos está cerrada.',
      })
      return
    }

    if (!perfil || !edicion) {
      setNotification({
        type: 'warning',
        text: 'No se pudo cargar tu cuenta o la edición.',
      })
      return
    }

    // Por ahora el backend exige los campos completos
    // incluso cuando se guarda como borrador.
    if (!validateGeneralData()) {
      setStep(1)
      return
    }

    const correspondingAuthor = coauthors.some(
      (author) => author.email === correspondingEmail
    )

    if (sendToCommittee && !correspondingAuthor) {
      setNotification({
        type: 'warning',
        text: 'Seleccione un autor de correspondencia.',
      })
      setStep(2)
      return
    }

    const tipoActual = edicion.tipos.find(
      (tipo) => tipo.nombre === form.type
    )

    if (
      !tipoActual ||
      coauthors.length - 1 > tipoActual.maxCoautores
    ) {
      setNotification({
        type: 'warning',
        text: 'Revise la cantidad de coautores permitidos.',
      })
      setStep(2)
      return
    }

    setGuardando(true)

    try {
      const datos = prepararTrabajo(
        
          form,
          coauthors,
          edicion,
          correspondingEmail
        )

      const trabajoAnterior = works.find(
        (work) => work.id === editingId
      )

      let guardado

      if (trabajoAnterior) {
        guardado = await editarTrabajo(
          trabajoAnterior.dbId,
          datos
        )
      } else {
        guardado = await crearTrabajo(datos)
      }

      // Enviar solamente si todavía está en borrador.
      if (sendToCommittee && guardado.estado === 'borrador') {
        await enviarTrabajo(guardado.id)
      }

      // Recuperamos los datos completos con sus relaciones.
      const actualizado = await obtenerTrabajo(guardado.id)

      const trabajoAdaptado = {
        ...adaptarTrabajo(actualizado),
        esAutor: actualizado.autorId === perfil.id,
      }

      setWorks((current) => {
        const existe = current.some(
          (work) => work.dbId === trabajoAdaptado.dbId
        )

        if (existe) {
          return current.map((work) =>
            work.dbId === trabajoAdaptado.dbId
              ? trabajoAdaptado
              : work
          )
        }

        return [trabajoAdaptado, ...current]
      })

      setEditingId(trabajoAdaptado.id)
      setSelectedId(trabajoAdaptado.id)
      setView('detail')

      setNotification({
        type: 'success',
        text: sendToCommittee
          ? `Trabajo enviado correctamente. Código: ${trabajoAdaptado.id}.`
          : 'Trabajo guardado correctamente en la base de datos.',
      })
    } catch (error) {
      setNotification({
        type: 'warning',
        text: error.message,
      })
    } finally {
      setGuardando(false)
    }
  }

  // 10. RETIRAR TRABAJOS
  async function removeWork(work) {
    if (guardando) return

    setConfirmDelete(null)

    if (!abierta) {
      setNotification({
        type: 'warning',
        text: 'La recepción está cerrada.',
      })
      return
    }

    if (!work.esAutor) {
      setNotification({
        type: 'warning',
        text: 'Solo el autor principal puede retirar el trabajo.',
      })
      return
    }

    setGuardando(true)

    try {
      await retirarTrabajo(work.dbId)

      // El backend conserva el registro con estado retirado.
      setWorks((current) =>
        current.map((item) =>
          item.dbId === work.dbId
            ? { ...item, status: 'Retirado' }
            : item
        )
      )

      setSelectedId(null)
      setView('list')
      navigate('/mis-trabajos')

      setNotification({
        type: 'success',
        text: `Se retiró el trabajo ${work.id}.`,
      })
    } catch (error) {
      setNotification({
        type: 'warning',
        text: error.message,
      })
    } finally {
      setGuardando(false)
    }
  }

  // 11. FILTROS
  function changeStatusFilter(status) {
    setFilter(status)
    setView('list')
  }

  function clearFilters() {
    setFilter('Todos')
    setQuery('')
  }

  // 12. INTERFAZ PRINCIPAL
  return (
    <div className="hu3">
      <div className="hu3-pagina">

        {/* Fecha de recepción obtenida de HU-2 */}
        {view !== 'detail' && edicion && (
          <div
            className={
              abierta
                ? 'hu3-fecha-limite'
                : 'hu3-fecha-limite hu3-fecha-limite--cerrada'
            }
          >
            <div>
              {abierta
                ? <Clock3 size={17} />
                : <AlertTriangle size={17} />
              }

              <span>
                <strong>
                  {abierta
                    ? 'Recepción abierta.'
                    : 'Recepción cerrada.'}
                </strong>{' '}
                Fecha límite: {fechaLimite} a las {horaLimite}.
              </span>
            </div>

            <strong className="hu3-fecha-limite__contador">
              {abierta
                ? `Faltan ${diasRestantes} días`
                : 'Modo lectura'}
            </strong>
          </div>
        )}

        {cargando && (
          <div className="hu3-panel" role="status">
            Cargando trabajos desde la base de datos...
          </div>
        )}

        {!cargando && view === 'list' && (
          <ListaTrabajos
            works={works}
            filteredWorks={filteredWorks}
            filter={filter}
            query={query}
            onFilterChange={changeStatusFilter}
            onQueryChange={setQuery}
            onClearFilters={clearFilters}
            onNewWork={startNewWork}
            onDetail={showWorkDetail}
            onEdit={startEdit}
            onWithdraw={setConfirmDelete}
          />
        )}

        {!cargando && view === 'form' && (
          <section className="hu3-contenido">
            <div className="hu3-encabezado-pagina">
              <div>
                <p className="hu3-sobretitulo">
                  ENVÍO DE TRABAJOS
                </p>

                <h1>
                  {editingId
                    ? 'Editar trabajo'
                    : 'Nuevo trabajo'}
                </h1>

                <p className="hu3-subtitulo">
                  Paso {step} de 3 · {obtenerNombrePaso(step)}
                </p>
              </div>

              <button
                className="hu3-btn hu3-btn--texto"
                onClick={returnToList}
                type="button"
              >
                <ArrowLeft size={16} />
                Volver a mis trabajos
              </button>
            </div>

            <IndicadorPasos step={step} />

            {step === 1 && (
              <PasoDatosGenerales
                edicion={edicion}
                form={form}
                errors={errors}
                onFieldChange={updateFormField}
                onTypeChange={changeWorkType}
                onKeywordInputChange={changeKeywordInput}
                onAddKeyword={addKeyword}
                onRemoveKeyword={removeKeyword}
                onSaveDraft={() => saveWork(false)}
                onContinue={continueToCoauthors}
              />
            )}

            {step === 2 && (
              <PasoCoautores
                edicion={edicion}
                form={form}
                coauthors={coauthors}
                correspondingEmail={correspondingEmail}
                newAuthor={newAuthor}
                errors={errors}
                onNewAuthorChange={changeNewAuthor}
                onCorrespondingChange={setCorrespondingEmail}
                onRemoveCoauthor={removeCoauthor}
                onAddCoauthor={addCoauthor}
                onBack={() => {
                  setErrors({})
                  setStep(1)
                }}
                onContinue={() => {
                  setErrors({})
                  setStep(3)
                }}
              />
            )}

            {step === 3 && (
              <PasoRevision
                form={form}
                coauthors={coauthors}
                correspondingEmail={correspondingEmail}
                onBack={() => setStep(2)}
                onSaveDraft={() => saveWork(false)}
                onSend={() => saveWork(true)}
              />
            )}

            {guardando && (
              <p role="status">
                Guardando los cambios en PostgreSQL...
              </p>
            )}
          </section>
        )}

        {!cargando && view === 'presentation' && (
          <MiPresentacion works={works} />
        )}

        {!cargando && view === 'detail' && selectedWork && (
          <DetalleTrabajo
            work={selectedWork}
            onBack={returnToList}
            onEdit={() => startEdit(selectedWork)}
            onSend={() => prepareDraftToSend(selectedWork)}
            onWithdraw={() => setConfirmDelete(selectedWork)}
            onPresentation={() => navigate('/mi-presentacion')}
            onToast={setNotification}
          />
        )}
      </div>

      <Notificacion
        notification={notification}
        onClose={() => setNotification(null)}
      />

      <ModalConfirmacion
        work={confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={removeWork}
      />
    </div>
  )
}

export default Hu3Page
