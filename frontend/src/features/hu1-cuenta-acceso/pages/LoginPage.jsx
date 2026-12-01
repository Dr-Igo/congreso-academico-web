import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getRoleHome, useAuth } from '../../../lib/auth'
import { api } from '../../../lib/api'

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { startSession } = useAuth()
  const [form, setForm] = useState({
    email: '',
    password: '',
    remember: false,
  })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)

  const handleChange = (event) => {
    const { name, value, checked, type } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
    setErrors((current) => ({ ...current, [name]: undefined, general: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (busy) return
    const nextErrors = {}

    if (!form.email.trim()) nextErrors.email = 'Ingrese su correo institucional.'
    if (!form.password) nextErrors.password = 'Ingrese su contraseña.'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setBusy(true)
    try {
      const data = await api('/auth/login', { method: 'POST', body: form, auth: false })
      startSession(data, form.remember)
      navigate(location.state?.from || getRoleHome(data.usuario.role), { replace: true })
    } catch (error) {
      setErrors({ general: error.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="hu1-auth-page">
      <div className="hu1-login-card">
        <h1>Inicio de sesión</h1>

        {location.state?.successMessage && (
          <div className="hu1-notice hu1-notice--success" role="status">
            <span aria-hidden="true">✓</span>
            <span>{location.state.successMessage}</span>
          </div>
        )}

        {errors.general && (
          <div className="hu1-notice hu1-notice--error" role="alert">
            <span aria-hidden="true">!</span>
            <span>{errors.general}</span>
          </div>
        )}

        <form noValidate onSubmit={handleSubmit}>
          <div className="hu1-field">
            <label htmlFor="email">Correo institucional</label>
            <input
              aria-invalid={Boolean(errors.email || errors.general)}
              id="email"
              name="email"
              onChange={handleChange}
              type="email"
              value={form.email}
            />
            {errors.email && <span className="hu1-field-error">{errors.email}</span>}
          </div>

          <div className="hu1-field">
            <label htmlFor="password">Contraseña</label>
            <div className="hu1-password-field">
              <input
                aria-invalid={Boolean(errors.password)}
                id="password"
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
            {errors.password && <span className="hu1-field-error">{errors.password}</span>}
          </div>

          <div className="hu1-form-options">
            <label className="hu1-checkbox">
              <input
                checked={form.remember}
                name="remember"
                onChange={handleChange}
                type="checkbox"
              />
              Recordarme en este equipo
            </label>
            <Link className="hu1-text-link" to="/recuperar-contrasena">¿Olvidó su contraseña?</Link>
          </div>

          <button className="hu1-button hu1-button--primary hu1-button--full" type="submit" disabled={busy}>
            {busy ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>

        <p className="hu1-auth-bottom">
          ¿No tiene una cuenta? <Link className="hu1-text-link" to="/registro">Registrarse como participante</Link>
        </p>
      </div>
    </section>
  )
}

export default LoginPage
