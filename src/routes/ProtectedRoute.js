import { Navigate } from 'react-router-dom'
import { getCurrentUser } from '../utils/storage'

export default function ProtectedRoute({ children }) {
  const user = getCurrentUser()

  // Pas connecté => login
  if (!user) {
    return <Navigate to="/login"/>
  }

  // Connecté => accès autorisé
  return children
}