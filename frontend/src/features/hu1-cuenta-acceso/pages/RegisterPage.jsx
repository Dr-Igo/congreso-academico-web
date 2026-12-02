import { useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { useAuth } from '../../../lib/auth'
import { api } from '../../../lib/api'

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  institution: 'Universidad de Lima',
  career: '',
  studentCode: '',
  password: '',
  confirmPassword: '',
  role: 'autor',
  acceptedTerms: false,
}

const institutionalEmail = /^[^\s@]+@(aloe\.)?ulima\.edu\.pe$/i

function fieldError(name, form) {
  if (name === 'firstName' && !form.firstName.trim()) return 'Este campo es obligatorio.'
  if (name === 'lastName' && !form.lastName.trim()) return 'Este campo es obligatorio.'
  if (name === 'email' && !institutionalEmail.test(form.email.trim())) {
    return 'Use un correo institucional válido (@aloe.ulima.edu.pe).'
  }
  if (name === 'career' && form.role !== 'revisor' && !form.career) {
    return 'Seleccione su carrera.'
  }
  if (
    name === 'password'
    && (form.password.length < 8 || !/[A-Z]/.test(form.password) || !/\d/.test(form.password))
  ) {
    return 'Use al menos 8 caracteres, una mayúscula y un número.'
  }
  if (name === 'confirmPassword' && form.confirmPassword !== form.password) {
    return 'Las contraseñas no coinciden.'
  }
  if (name === 'acceptedTerms' && !form.acceptedTerms) {
    return 'Debe aceptar las bases y el tratamiento de datos.'
  }
  return ''
}

function validate(form) {
  const errors = {}
  const fields = ['firstName', 'lastName', 'email', 'career', 'password', 'confirmPassword', 'acceptedTerms']

  fields.forEach((name) => {
    const error = fieldError(name, form)
    if (error) errors[name] = error
  })

  return errors
}

function RegisterPage() {
  const navigate = useNavigate()
  const { startSession } = useAuth()
  const { edition } = useOutletContext()
  const receptionDate = edition?.recepcionFecha?.split('-').reverse().join('/')
  const receptionTime = edition?.recepcionHora
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState('')

  const handleChange = (event) => {
    const { name, value, checked, type } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
    setFailure('')
    setErrors((current) => {
      const next = { ...current }
      delete next[name]
      if (name === 'role' && value === 'revisor') delete next.career
      return next
    })
  }

  const handleBlur = (event) => {
    const name = event.target.name
    const error = fieldError(name, form)

    setErrors((current) => {
      const next = { ...current }
      if (error) next[name] = error
      else delete next[name]
      return next
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (busy) return
    setFailure('')
    const nextErrors = validate(form)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    setBusy(true)
    try {
      const data = await api('/auth/registro', { method: 'POST', body: form, auth: false })
      startSession(data)
      navigate('/registro-exitoso', { replace: true })
    } catch (error) {
      setErrors(error.fields ?? {})
      setFailure(error.message)
    } finally {
      setBusy(false)
    }
  }

  const errorCount = Object.keys(errors).length
  const validPassword = !fieldError('password', form)
  const matchingPasswords = form.password === form.confirmPassword && form.confirmPassword !== ''

  return (
    <section className="hu1-register-page">
      <div className="hu1-register-layout">
        <div className="hu1-register-main">
          <h1 className="hu1-page-title">Registro de participante</h1>
          <p className="hu1-page-subtitle">Los campos marcados con asterisco son obligatorios.</p>

          {(errorCount > 0 || failure) && (
            <div className="hu1-notice hu1-notice--error" role="alert">
              <span aria-hidden="true">!</span>
              <span>{failure || `Revise ${errorCount} ${errorCount === 1 ? 'campo' : 'campos'} con errores antes de continuar.`}</span>
            </div>
          )}

          <form noValidate onSubmit={handleSubmit}>
            <div className="hu1-form-grid">
              <div className="hu1-field">
                <label htmlFor="firstName">Nombres *</label>
                <input
                  aria-invalid={Boolean(errors.firstName)}
                  id="firstName"
                  name="firstName"
                  onBlur={handleBlur}
                  onChange={handleChange}
                  value={form.firstName}
                />
                {errors.firstName && <span className="hu1-field-error">{errors.firstName}</span>}
              </div>

              <div className="hu1-field">
                <label htmlFor="lastName">Apellidos *</label>
                <input
                  aria-invalid={Boolean(errors.lastName)}
                  id="lastName"
                  name="lastName"
                  onBlur={handleBlur}
                  onChange={handleChange}
                  value={form.lastName}
                />
                {errors.lastName && <span className="hu1-field-error">{errors.lastName}</span>}
              </div>

              <div className="hu1-field">
                <label htmlFor="registerEmail">Correo institucional *</label>
                <input
                  aria-invalid={Boolean(errors.email)}
                  id="registerEmail"
                  name="email"
                  onBlur={handleBlur}
                  onChange={handleChange}
                  type="email"
                  value={form.email}
                />
                {errors.email ? (
                  <span className="hu1-field-error">{errors.email}</span>
                ) : (
                  <span className="hu1-field-help">Se usará para todas las notificaciones.</span>
                )}
              </div>

              <div className="hu1-field">
                <label htmlFor="institution">Institución *</label>
                <select id="institution" name="institution" onChange={handleChange} value={form.institution}>
                  <option>Universidad de Lima</option>
                  <option>Pontificia Universidad Católica del Perú</option>
                  <option>Universidad Nacional de Ingeniería</option>
                </select>
              </div>

              <div className="hu1-field">
                <label htmlFor="registerPassword">Contraseña *</label>
                <div className="hu1-password-field">
                  <input
                    aria-invalid={Boolean(errors.password)}
                    className={errorCount > 0 && validPassword ? 'hu1-valid-field' : ''}
                    id="registerPassword"
                    name="password"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                  />
                  <button
                    className="hu1-password-toggle"
                    onClick={() => setShowPassword((current) => !current)}
                    type="button"
                  >
                    {showPassword ? 'Ocultar' : 'Mostrar'}
                  </button>
                </div>
                {errors.password ? (
                  <span className="hu1-field-error">{errors.password}</span>
                ) : errorCount > 0 ? (
                  <span className="hu1-valid-text">Contraseña segura.</span>
                ) : (
                  <span className="hu1-field-help">Mínimo 8 caracteres, una mayúscula y un número.</span>
                )}
              </div>

              <div className="hu1-field">
                <label htmlFor="confirmPassword">Confirmar contraseña *</label>
                <div className="hu1-password-field">
                  <input
                    aria-invalid={Boolean(errors.confirmPassword)}
                    id="confirmPassword"
                    name="confirmPassword"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={form.confirmPassword}
                  />
                  <button
                    aria-controls="confirmPassword"
                    aria-label={showConfirmPassword ? 'Ocultar confirmación de contraseña' : 'Mostrar confirmación de contraseña'}
                    className="hu1-password-toggle"
                    onClick={() => setShowConfirmPassword((current) => !current)}
                    type="button"
                  >
                    {showConfirmPassword ? 'Ocultar' : 'Mostrar'}
                  </button>
                </div>
                {errors.confirmPassword && <span className="hu1-field-error">{errors.confirmPassword}</span>}
              </div>

              {form.role !== 'revisor' && (
                <>
                  <div className="hu1-field">
                    <label htmlFor="career">Carrera *</label>
                    <select
                      aria-invalid={Boolean(errors.career)}
                      id="career"
                      name="career"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={form.career}
                    >
                      <option value="">Seleccione una carrera</option>
                      <option>Ingeniería de Sistemas</option>
                      <option>Ingeniería Industrial</option>
                      <option>Comunicación</option>
                      <option>Economía</option>
                    </select>
                    {errors.career && <span className="hu1-field-error">{errors.career}</span>}
                  </div>

                  <div className="hu1-field">
                    <label htmlFor="studentCode">Código de alumno</label>
                    <input
                      id="studentCode"
                      inputMode="numeric"
                      name="studentCode"
                      onChange={handleChange}
                      value={form.studentCode}
                    />
                    {errors.studentCode && <span className="hu1-field-error">{errors.studentCode}</span>}
                  </div>
                </>
              )}

              <fieldset className="hu1-fieldset">
                <legend>Deseo participar como *</legend>
                <div className="hu1-role-options">
                  {[
                    ['autor', 'Autor', 'Enviaré uno o más trabajos.'],
                    ['revisor', 'Revisor', 'Evaluaré trabajos asignados.'],
                    ['ambos', 'Ambos', 'Participaré como autor y revisor.'],
                  ].map(([value, title, description]) => (
                    <label
                      className={`hu1-role-option${form.role === value ? ' hu1-role-option--selected' : ''}`}
                      key={value}
                    >
                      <input
                        checked={form.role === value}
                        name="role"
                        onChange={handleChange}
                        type="radio"
                        value={value}
                      />
                      <span><strong>{title}</strong><small>{description}</small></span>
                    </label>
                  ))}
                </div>
              </fieldset>
              {errors.role && <span className="hu1-field-error">{errors.role}</span>}

              <label className="hu1-checkbox hu1-terms">
                <input
                  checked={form.acceptedTerms}
                  name="acceptedTerms"
                  onChange={handleChange}
                  type="checkbox"
                />
                Acepto las bases del congreso y el tratamiento de mis datos.
              </label>
              {errors.acceptedTerms && <span className="hu1-field-error">{errors.acceptedTerms}</span>}

              <div className="hu1-form-actions hu1-form-actions--full">
                <Link className="hu1-button hu1-button--outline" to="/">Cancelar</Link>
                <button className="hu1-button hu1-button--primary" type="submit" disabled={busy}>{busy ? 'Creando…' : 'Crear mi cuenta'}</button>
              </div>
            </div>
          </form>
        </div>

        <aside className="hu1-register-aside">
          {errorCount > 0 ? (
            <>
              <h2>Requisitos de la contraseña</h2>
              <ul className="hu1-password-checks">
                <li className={form.password.length >= 8 ? '' : 'hu1-check--error'}>
                  {form.password.length >= 8 ? '✓' : '×'} Mínimo 8 caracteres
                </li>
                <li className={/[A-Z]/.test(form.password) ? '' : 'hu1-check--error'}>
                  {/[A-Z]/.test(form.password) ? '✓' : '×'} Al menos una mayúscula
                </li>
                <li className={/\d/.test(form.password) ? '' : 'hu1-check--error'}>
                  {/\d/.test(form.password) ? '✓' : '×'} Al menos un número
                </li>
                <li className={matchingPasswords ? '' : 'hu1-check--error'}>
                  {matchingPasswords ? '✓' : '×'} La confirmación debe coincidir
                </li>
              </ul>
            </>
          ) : (
            <>
              <h2>Antes de registrarse</h2>
              <p>
                {receptionDate && receptionTime
                  ? `La recepción de trabajos cierra el ${receptionDate} a las ${receptionTime}. Después de ese plazo no será posible editar los envíos.`
                  : 'Consulte la fecha de cierre de recepción en las bases del congreso.'}
              </p>
              <p>
                Si participa como revisor, deberá declarar sus líneas de interés para recibir
                asignaciones relacionadas con su experiencia.
              </p>
            </>
          )}
        </aside>
      </div>
    </section>
  )
}

export default RegisterPage
