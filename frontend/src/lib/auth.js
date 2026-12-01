import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

export function useAuth() {
  return useContext(AuthContext)
}

export const ROLE_LABELS = {
  autor: 'Autor',
  revisor: 'Revisor',
  ambos: 'Autor y revisor',
  comite: 'Comité organizador',
}

export function getRoleHome(role) {
  if (role === 'comite') return '/gestion-revisiones'
  if (role === 'revisor') return '/bandeja-revisor'
  return '/mis-trabajos'
}

export function roleCanAccess(role, allowedRoles) {
  return !allowedRoles?.length || allowedRoles.includes(role)
}
