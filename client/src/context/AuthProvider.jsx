import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from './authContext.js'
import { apiFetch } from '../api.js'

function ucitajKorisnika() {
  try {
    const tekst = localStorage.getItem('korisnik')
    return tekst ? JSON.parse(tekst) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [korisnik, setKorisnik] = useState(ucitajKorisnika)
  const navigate = useNavigate()

  const prijaviSe = useCallback((noviToken, noviKorisnik) => {
    localStorage.setItem('token', noviToken)
    localStorage.setItem('korisnik', JSON.stringify(noviKorisnik))
    setToken(noviToken)
    setKorisnik(noviKorisnik)
  }, [])

  const odjaviSe = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('korisnik')
    setToken(null)
    setKorisnik(null)
  }, [])

  const zahtjev = useCallback((putanja, opcije) => {
    return apiFetch(putanja, opcije, () => {
      odjaviSe()
      navigate('/login', { replace: true })
    })
  }, [navigate, odjaviSe])

  return (
    <AuthContext.Provider value={{ token, korisnik, prijaviSe, odjaviSe, zahtjev }}>
      {children}
    </AuthContext.Provider>
  )
}
