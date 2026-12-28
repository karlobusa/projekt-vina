import { useContext, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/authContext.js'
import { API } from '../api.js'

export function Logout() {
  const { odjaviSe } = useContext(AuthContext)
  const navigate = useNavigate()

  useEffect(() => {
    fetch(`${API}/auth/logout`, { method: 'POST' })
      .catch(() => {})
      .finally(() => {
        odjaviSe()
        navigate('/login', { replace: true })
      })
  }, [navigate, odjaviSe])

  return (
    <main className="sadrzaj">
      <p>Odjava u tijeku…</p>
    </main>
  )
}
