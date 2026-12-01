import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../lib/auth'
import { api } from '../../../lib/api'

function CommitteeInvitationPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { startSession } = useAuth()
  const invitationFromUrl = new URLSearchParams(location.search).get('invitacion') || ''
  const [form, setForm] = useState({
    invitation: invitationFromUrl,
    firstName: '',
    lastName: '',
    email: '',
    institution: 'Universidad de Lima',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (busy) return
    setFailure('')
    const nextErrors = {}

    if (!form.invitation.trim()) {
      nextErrors.invitation = 'Ingrese el código que recibió por correo.'
    }
    if (!form.firstName.trim()) nextErrors.firstName = 'Ingrese sus nombres.'
    if (!form.lastName.trim()) nextErrors.lastName = 'Ingrese sus apellidos.'
    if (!/^[^\s@]+@(aloe\.)?ulima\.edu\.pe$/i.test(form.email.trim())) {
      nextErrors.email = 'Ingrese un correo institucional válido.'
    }
    if (form.password.length < 8 || !/[A-Z]/.test(form.password) || !/\d/.test(form.password)) {
      nextErrors.password = 'Use al menos 8 caracteres, una mayúscula y un número.'
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Las contraseñas no coinciden.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setBusy(true)
    try {
      const data = await api('/auth/invitaciones/aceptar', {
        method: 'POST', body: { ...form, invitation: form.invitation.trim() }, auth: false,
      })
      startSession(data)
      navigate('/registro-exitoso', { replace: true })
    } catch (error) {
      setErrors(error.fields ?? {})
      setFailure(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="auth-section auth-section--wide">
      <div className="auth-card">
        <div className="registration-form">
          <div className="auth-heading">
            <p className="eyebrow eyebrow--dark">Invitación del comité</p>
            <h1>Registro de miembro del comité</h1>
            <p>Complete sus datos utilizando la invitación enviada por la organización.</p>
          </div>

          {(Object.values(errors).some(Boolean) || failure) && (
            <div className="notification notification--error" role="alert">
              {failure || 'Revise los campos marcados antes de continuar.'}
            </div>
          )}

          <form noValidate onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="invitation">Código de invitación *</label>
              <input
                aria-invalid={Boolean(errors.invitation)}
                id="invitation"
                name="invitation"
                onChange={handleChange}
                placeholder="Código recibido por correo"
                value={form.invitation}
              />
              {errors.invitation ? (
                <span className="field-error">{errors.invitation}</span>
              ) : (
                <span className="field-help">Use el enlace o el código recibido por correo.</span>
              )}
            </div>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="committeeFirstName">Nombres *</label>
                <input id="committeeFirstName" name="firstName" onChange={handleChange} value={form.firstName} />
                {errors.firstName && <span className="field-error">{errors.firstName}</span>}
              </div>
              <div className="field">
                <label htmlFor="committeeLastName">Apellidos *</label>
                <input id="committeeLastName" name="lastName" onChange={handleChange} value={form.lastName} />
                {errors.lastName && <span className="field-error">{errors.lastName}</span>}
              </div>
              <div className="field field--full">
                <label htmlFor="committeeEmail">Correo institucional *</label>
                <input id="committeeEmail" name="email" onChange={handleChange} type="email" value={form.email} />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>
              <div className="field field--full">
                <label htmlFor="committeeInstitution">Institución *</label>
                <input id="committeeInstitution" name="institution" onChange={handleChange} value={form.institution} />
                {errors.institution && <span className="field-error">{errors.institution}</span>}
              </div>
              <div className="field">
                <label htmlFor="committeePassword">Contraseña *</label>
                <input id="committeePassword" name="password" onChange={handleChange} type="password" value={form.password} />
                {errors.password && <span className="field-error">{errors.password}</span>}
              </div>
              <div className="field">
                <label htmlFor="committeeConfirmPassword">Confirmar contraseña *</label>
                <input id="committeeConfirmPassword" name="confirmPassword" onChange={handleChange} type="password" value={form.confirmPassword} />
                {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
              </div>
            </div>

            <div className="form-actions">
              <Link className="button button--secondary" to="/">Cancelar</Link>
              <button className="button button--primary" type="submit" disabled={busy}>{busy ? 'Activando…' : 'Activar cuenta'}</button>
            </div>
          </form>
        </div>

        <aside className="registration-aside">
          <p className="eyebrow">Acceso institucional</p>
          <h2>Comité organizador</h2>
          <p>Esta modalidad de registro solo está disponible mediante una invitación vigente.</p>
          <ul>
            <li><strong>Gestión de la edición</strong><span>Configure fechas, ejes y criterios.</span></li>
            <li><strong>Gestión de revisiones</strong><span>Asigne revisores y controle los plazos.</span></li>
          </ul>
        </aside>
      </div>
    </section>
  )
}

export default CommitteeInvitationPage
