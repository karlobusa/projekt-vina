import { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/authContext.js'
import { apiFetch } from '../api.js'

export function Login() {
  const [email, setEmail] = useState('')
  const [lozinka, setLozinka] = useState('')
  const [greska, setGreska] = useState('')
  const { prijaviSe } = useContext(AuthContext)
  const navigate = useNavigate()

  async function posaljiPrijavu(event) {
    event.preventDefault()
    setGreska('')

    try {
      const podaci = await apiFetch('/auth/login', {
        method: 'POST',
        body: { email, lozinka }
      })
      prijaviSe(podaci.token, podaci.korisnik)
      navigate('/', { replace: true })
    } catch (err) {
      setGreska(err.message)
    }
  }

  return (
    <main className="sadrzaj uski-sadrzaj">
      <h1>Prijava</h1>
      {greska && <p className="poruka-greska">{greska}</p>}
      <form className="obrazac" onSubmit={posaljiPrijavu}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          Lozinka
          <input
            type="password"
            value={lozinka}
            onChange={(e) => setLozinka(e.target.value)}
            required
          />
        </label>
        <button type="submit" className="gumb-glavni">Prijavi se</button>
      </form>
      <p className="pomocni-tekst">
        Nemaš račun? <Link to="/register">Registriraj se</Link>
      </p>
    </main>
  )
}
