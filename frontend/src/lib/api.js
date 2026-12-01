const base = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3000' : '')).replace(/\/+$/, '')
const tokenKey = 'congreso-api-token'

export function getToken() {
  return sessionStorage.getItem(tokenKey) || localStorage.getItem(tokenKey)
}

export function setToken(token, remember = false) {
  sessionStorage.removeItem(tokenKey)
  localStorage.removeItem(tokenKey)
  if (token) (remember ? localStorage : sessionStorage).setItem(tokenKey, token)
}

export async function api(path, { method = 'GET', body, auth = true, signal } = {}) {
  if (!base) throw new Error('Falta configurar la URL de la API del congreso.')
  const token = auth ? getToken() : null
  let response
  try {
    response = await fetch(`${base}/api${path}`, {
      method,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('No se pudo conectar con la API. Intente nuevamente.', { cause: error })
  }
  if (response.status === 204) return null
  const data = await response.json().catch(() => null)
  if (!response.ok || data === null) {
    throw Object.assign(new Error(data?.mensaje || 'La API no pudo completar la solicitud.'), {
      status: response.status,
      fields: data?.campos,
    })
  }
  return data
}
