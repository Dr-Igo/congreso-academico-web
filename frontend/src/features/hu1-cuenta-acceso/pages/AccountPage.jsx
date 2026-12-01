import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { useAuth } from '../../../lib/auth'
import { api } from '../../../lib/api'

function AccountPage() {
  const { session, setSession } = useAuth()
  const { edition, editionError } = useOutletContext()
  const [profile, setProfile] = useState(session)
  const [passwordForm, setPasswordForm] = useState({ current: '', next: '', confirm: '' })
  const [profileMessage, setProfileMessage] = useState(null)
  const [passwordMessage, setPasswordMessage] = useState(null)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [changing, setChanging] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteMessage, setInviteMessage] = useState(null)
  const [inviting, setInviting] = useState(false)
  const canReview = profile.role === 'revisor' || profile.role === 'ambos'
  const interests = edition?.ejes ?? []
  const selectedInterests = interests.filter(({ id }) => profile.interests.includes(id))

  const handleProfileChange = (event) => {
    const { name, value } = event.target
    setProfile((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setProfileMessage(null)
  }

  const toggleInterest = (interest) => {
    setProfile((current) => ({
      ...current,
      interests: current.interests.includes(interest)
        ? current.interests.filter((item) => item !== interest)
        : [...current.interests, interest],
    }))
    setErrors((current) => ({ ...current, interests: undefined }))
    setProfileMessage(null)
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    if (saving || (canReview && !edition)) return
    const nextErrors = {}

    if (!profile.firstName.trim()) nextErrors.firstName = 'Ingrese sus nombres.'
    if (!profile.lastName.trim()) nextErrors.lastName = 'Ingrese sus apellidos.'
    if (!profile.institution.trim()) nextErrors.institution = 'Ingrese su institución.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setProfileMessage({ type: 'error', text: 'Revise los campos marcados.' })
      return
    }

    setSaving(true)
    try {
      const saved = await api('/mi-cuenta', {
        method: 'PATCH',
        body: {
          firstName: profile.firstName, lastName: profile.lastName, institution: profile.institution,
          interests: selectedInterests.map(({ id }) => id),
        },
      })
      setSession(saved)
      setProfile(saved)
      setProfileMessage({ type: 'success', text: 'Los datos de su cuenta se guardaron correctamente.' })
    } catch (error) {
      setErrors(error.fields ?? {})
      setProfileMessage({ type: 'error', text: error.message })
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = (event) => {
    const { name, value } = event.target
    setPasswordForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setPasswordMessage(null)
  }

  const changePassword = async (event) => {
    event.preventDefault()
    if (changing) return
    const nextErrors = {}

    if (!passwordForm.current) nextErrors.current = 'Ingrese su contraseña actual.'
    if (passwordForm.next.length < 8 || !/[A-Z]/.test(passwordForm.next) || !/\d/.test(passwordForm.next)) {
      nextErrors.next = 'Use al menos 8 caracteres, una mayúscula y un número.'
    }
    if (passwordForm.next !== passwordForm.confirm) {
      nextErrors.confirm = 'Las contraseñas no coinciden.'
    }

    setErrors((current) => ({ ...current, ...nextErrors }))
    if (Object.keys(nextErrors).length > 0) {
      setPasswordMessage({ type: 'error', text: 'No se pudo cambiar la contraseña.' })
      return
    }

    setChanging(true)
    try {
      await api('/mi-cuenta/contrasena', { method: 'PATCH', body: passwordForm })
      setPasswordForm({ current: '', next: '', confirm: '' })
      setPasswordMessage({ type: 'success', text: 'La contraseña se actualizó correctamente.' })
    } catch (error) {
      setErrors((current) => ({ ...current, ...error.fields }))
      setPasswordMessage({ type: 'error', text: error.message })
    } finally {
      setChanging(false)
    }
  }

  async function invite(event) {
    event.preventDefault()
    if (inviting) return
    setInviting(true)
    setInviteMessage(null)
    try {
      await api('/auth/invitaciones', { method: 'POST', body: { email: inviteEmail } })
      setInviteEmail('')
      setInviteMessage({ type: 'success', text: 'Invitación enviada al correo institucional.' })
    } catch (error) {
      setInviteMessage({ type: 'error', text: error.fields?.email ?? error.message })
    } finally {
      setInviting(false)
    }
  }

  return (
    <section className="hu1-account-page">
      <div className="hu1-account-content">
        <div className="hu1-account-heading">
          <div>
            <h1 className="hu1-page-title">Mi cuenta</h1>
            <p className="hu1-page-subtitle">Datos personales, líneas de interés y seguridad.</p>
          </div>
          <button className="hu1-button hu1-button--primary" form="profile-form" type="submit" disabled={saving || (canReview && !edition)}>
            {saving ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </div>

        <div className="hu1-account-layout">
          <div className="hu1-account-column">
            <form className="hu1-account-panel" id="profile-form" noValidate onSubmit={saveProfile}>
              <h2>Datos personales</h2>

              {profileMessage && (
                <div className={`hu1-notice hu1-notice--${profileMessage.type}`} role="status">
                  <span aria-hidden="true">{profileMessage.type === 'success' ? '✓' : '!'}</span>
                  <span>{profileMessage.text}</span>
                </div>
              )}

              <div className="hu1-form-grid">
                <div className="hu1-field">
                  <label htmlFor="accountFirstName">Nombres</label>
                  <input
                    aria-invalid={Boolean(errors.firstName)}
                    id="accountFirstName"
                    name="firstName"
                    onChange={handleProfileChange}
                    value={profile.firstName}
                  />
                  {errors.firstName && <span className="hu1-field-error">{errors.firstName}</span>}
                </div>
                <div className="hu1-field">
                  <label htmlFor="accountLastName">Apellidos</label>
                  <input
                    aria-invalid={Boolean(errors.lastName)}
                    id="accountLastName"
                    name="lastName"
                    onChange={handleProfileChange}
                    value={profile.lastName}
                  />
                  {errors.lastName && <span className="hu1-field-error">{errors.lastName}</span>}
                </div>
                <div className="hu1-field">
                  <label htmlFor="accountEmail">Correo institucional</label>
                  <input
                    className="hu1-account-email"
                    id="accountEmail"
                    readOnly
                    type="email"
                    value={profile.email}
                  />
                </div>
                <div className="hu1-field">
                  <label htmlFor="accountInstitution">Institución</label>
                  <input
                    id="accountInstitution"
                    name="institution"
                    onChange={handleProfileChange}
                    value={profile.institution}
                  />
                  {errors.institution && <span className="hu1-field-error">{errors.institution}</span>}
                </div>
                <p className="hu1-account-help">Para cambiarlo, escriba al comité organizador.</p>
              </div>
            </form>

            {canReview && (
              <section className="hu1-account-panel">
                <div className="hu1-interest-heading">
                  <div>
                    <h2>Líneas de interés como revisor</h2>
                  </div>
                  <span>{selectedInterests.length} de {interests.length} seleccionadas</span>
                </div>
                <p className="hu1-interest-description">Las asignaciones priorizan sus líneas declaradas.</p>
                <div className="hu1-interest-options">
                  {interests.map(({ id, nombre }) => {
                    const selected = profile.interests.includes(id)
                    return (
                      <button
                        className={`hu1-interest-option${selected ? ' hu1-interest-option--selected' : ''}`}
                        key={id}
                        aria-pressed={selected}
                        onClick={() => toggleInterest(id)}
                        type="button"
                      >
                        {nombre}{selected ? ' ✓' : ''}
                      </button>
                    )
                  })}
                </div>
                {!edition && <p role={editionError ? 'alert' : 'status'}>{editionError || 'Cargando ejes temáticos…'}</p>}
                {edition && interests.length === 0 && <p>La edición vigente aún no tiene ejes.</p>}
                {errors.interests && <p className="hu1-field-error">{errors.interests}</p>}
              </section>
            )}
          </div>

          <div className="hu1-account-column">
            <form className="hu1-account-panel hu1-account-password" noValidate onSubmit={changePassword}>
              <h2>Cambiar contraseña</h2>

              {passwordMessage && (
                <div className={`hu1-notice hu1-notice--${passwordMessage.type}`} role="status">
                  <span aria-hidden="true">{passwordMessage.type === 'success' ? '✓' : '!'}</span>
                  <span>{passwordMessage.text}</span>
                </div>
              )}

              <div className="hu1-field">
                <label htmlFor="currentPassword">Contraseña actual</label>
                <input
                  aria-invalid={Boolean(errors.current)}
                  id="currentPassword"
                  name="current"
                  onChange={handlePasswordChange}
                  type="password"
                  value={passwordForm.current}
                />
                {errors.current && <span className="hu1-field-error">{errors.current}</span>}
              </div>
              <div className="hu1-field">
                <label htmlFor="nextPassword">Nueva contraseña</label>
                <input
                  aria-invalid={Boolean(errors.next)}
                  id="nextPassword"
                  name="next"
                  onChange={handlePasswordChange}
                  type="password"
                  value={passwordForm.next}
                />
                {errors.next ? (
                  <span className="hu1-field-error">{errors.next}</span>
                ) : (
                  <span className="hu1-field-help">Mínimo 8 caracteres, una mayúscula y un número.</span>
                )}
              </div>
              <div className="hu1-field">
                <label htmlFor="confirmAccountPassword">Confirmar nueva contraseña</label>
                <input
                  aria-invalid={Boolean(errors.confirm)}
                  id="confirmAccountPassword"
                  name="confirm"
                  onChange={handlePasswordChange}
                  type="password"
                  value={passwordForm.confirm}
                />
                {errors.confirm && <span className="hu1-field-error">{errors.confirm}</span>}
              </div>
              <button className="hu1-button hu1-button--outline hu1-button--full" type="submit" disabled={changing}>
                {changing ? 'Actualizando…' : 'Actualizar contraseña'}
              </button>
            </form>

            {profile.role === 'comite' && (
              <form className="hu1-account-panel" onSubmit={invite}>
                <h2>Invitar a un miembro del comité</h2>
                <div className="hu1-field">
                  <label htmlFor="inviteEmail">Correo institucional</label>
                  <input id="inviteEmail" type="email" value={inviteEmail} required
                    onChange={(event) => setInviteEmail(event.target.value)} />
                </div>
                {inviteMessage && (
                  <p className={`hu1-notice hu1-notice--${inviteMessage.type}`} role="status">{inviteMessage.text}</p>
                )}
                <button className="hu1-button hu1-button--outline" type="submit" disabled={inviting}>
                  {inviting ? 'Enviando…' : 'Enviar invitación'}
                </button>
              </form>
            )}

            {canReview && (
              <section className="hu1-account-panel">
                <span className="hu1-activity-title">Mi actividad</span>
                <Link className="hu1-text-link" to="/bandeja-revisor">Ver mi bandeja de revisión</Link>
              </section>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default AccountPage
