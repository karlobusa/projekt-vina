import { useContext } from 'react'
import { Navigate } from 'react-router-dom'
import { AuthContext } from '../context/authContext.js'

export function ZasticenaRuta({ children, samoAdmin = false }) {
  const { token, korisnik } = useContext(AuthContext)

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (samoAdmin && (!korisnik || korisnik.uloga !== 'admin')) {
    return <Navigate to="/" replace />
  }

  return children
}
