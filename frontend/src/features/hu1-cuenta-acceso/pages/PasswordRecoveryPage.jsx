import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../../../lib/api'

const initialForm = {
  email: '',
  password: '',
  confirmPassword: '',
}

function PasswordRecoveryPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const token = params.get('token')
  const [sent, setSent] = useState(false)
  const step = token ? 3 : sent ? 2 : 1
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
  }

  const handleEmailSubmit = async (event) => {
    event.preventDefault()
    if (busy) return
    setError('')
    if (!/^[^\s@]+@(aloe\.)?ulima\.edu\.pe$/i.test(form.email.trim())) {
      setError('Ingrese un correo institucional válido.')
      return
    }
    setBusy(true)
    try {
      await api('/auth/recuperacion', { method: 'POST', body: { email: form.email }, auth: false })
      setSent(true)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  const handlePasswordSubmit = async (event) => {
    event.preventDefault()
    if (busy) return
    setError('')
    if (form.password.length < 8 || !/[A-Z]/.test(form.password) || !/\d/.test(form.password)) {
      setError('Use al menos 8 caracteres, una mayúscula y un número.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setBusy(true)
    try {
      await api('/auth/recuperacion/confirmar', {
        method: 'POST', body: { token, password: form.password, confirmPassword: form.confirmPassword }, auth: false,
      })
      navigate('/iniciar-sesion', {
        replace: true,
        state: { successMessage: 'Contraseña actualizada correctamente. Ya puede iniciar sesión.' },
      })
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="hu1-auth-page">
      <div className="hu1-recovery-card">
        <div className="hu1-recovery-progress" aria-label={`Paso ${step} de 3`}>
          {[
            [1, '1. Correo'],
            [2, '2. Envío'],
            [3, '3. Nueva contraseña'],
          ].map(([number, label]) => (
            <span
              className={`hu1-recovery-step${number === step ? ' hu1-recovery-step--active' : ''}${number < step ? ' hu1-recovery-step--complete' : ''}`}
              key={number}
              aria-current={step === number ? 'step' : undefined}
            >
              {label}
            </span>
          ))}
        </div>

        {step === 1 && (
          <>
            <h1>Recuperar contraseña</h1>
            <p className="hu1-page-subtitle">
              Ingrese el correo con el que se registró. Le enviaremos un enlace para crear una nueva contraseña.
            </p>
            <form noValidate onSubmit={handleEmailSubmit}>
              <div className="hu1-field">
                <label htmlFor="recoveryEmail">Correo institucional</label>
                <input
                  aria-invalid={Boolean(error)}
                  id="recoveryEmail"
                  name="email"
                  onChange={handleChange}
                  type="email"
                  value={form.email}
                />
                {error ? (
                  <span className="hu1-field-error">{error}</span>
                ) : (
                  <span className="hu1-field-help">El enlace vence en 30 minutos.</span>
                )}
              </div>
              <div className="hu1-recovery-actions">
                <button className="hu1-button hu1-button--primary" type="submit" disabled={busy}>{busy ? 'Enviando…' : 'Enviar enlace'}</button>
                <Link className="hu1-button hu1-button--outline" to="/iniciar-sesion">Volver</Link>
              </div>
            </form>
          </>
        )}

        {step === 2 && (
          <>
            <div className="hu1-notice hu1-notice--success" role="status">
              <span aria-hidden="true">✓</span>
              <span>
                Si existe una cuenta para <strong>{form.email}</strong>, recibirá un enlace.
              </span>
            </div>
            <h1>Revise su correo</h1>
            <p className="hu1-page-subtitle">
              El enlace vence en 30 minutos. Si no lo encuentra, revise la carpeta de correo no deseado antes de solicitar uno nuevo.
            </p>
            <div className="hu1-recovery-inline">
              <button className="hu1-button hu1-button--outline" onClick={handleEmailSubmit} type="button" disabled={busy}>
                {busy ? 'Enviando…' : 'Reenviar enlace'}
              </button>
              {error && <span className="hu1-field-error" role="alert">{error}</span>}
            </div>
            <p className="hu1-recovery-return">
              <Link className="hu1-text-link" to="/iniciar-sesion">Volver al inicio de sesión</Link>
            </p>
          </>
        )}

        {step === 3 && (
          <>
            <h1>Cree su nueva contraseña</h1>
            <p className="hu1-page-subtitle">
              La nueva contraseña reemplaza a la anterior en todos sus dispositivos.
            </p>
            <form noValidate onSubmit={handlePasswordSubmit}>
              <div className="hu1-field">
                <label htmlFor="newPassword">Nueva contraseña</label>
                <div className="hu1-password-field">
                  <input
                    id="newPassword"
                    name="password"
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
                <span className="hu1-field-help">Mínimo 8 caracteres, una mayúscula y un número.</span>
              </div>
              <div className="hu1-field">
                <label htmlFor="confirmNewPassword">Confirmar nueva contraseña</label>
                <input
                  aria-invalid={Boolean(error)}
                  className={!error && form.confirmPassword === form.password ? 'hu1-valid-field' : ''}
                  id="confirmNewPassword"
                  name="confirmPassword"
                  onChange={handleChange}
                  type="password"
                  value={form.confirmPassword}
                />
                {error ? (
                  <span className="hu1-field-error">{error}</span>
                ) : form.password && form.password === form.confirmPassword ? (
                  <span className="hu1-valid-text">Las contraseñas coinciden.</span>
                ) : null}
              </div>
              <button className="hu1-button hu1-button--primary hu1-button--full" type="submit" disabled={busy}>
                {busy ? 'Guardando…' : 'Guardar contraseña'}
              </button>
              <Link className="hu1-text-link" to="/recuperar-contrasena" onClick={() => { setSent(false); setError('') }}>
                Solicitar otro enlace
              </Link>
            </form>
          </>
        )}
      </div>
    </section>
  )
}

export default PasswordRecoveryPage
