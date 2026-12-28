import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch } from '../api.js'

export function Register() {
  const [korisnickoIme, setKorisnickoIme] = useState('')
  const [email, setEmail] = useState('')
  const [lozinka, setLozinka] = useState('')
  const [ponoviLozinku, setPonoviLozinku] = useState('')
  const [greska, setGreska] = useState('')
  const navigate = useNavigate()

  async function posaljiRegistraciju(event) {
    event.preventDefault()
    setGreska('')

    if (lozinka !== ponoviLozinku) {
      setGreska('Lozinke se ne podudaraju.')
      return
    }

    try {
      await apiFetch('/auth/register', {
        method: 'POST',
        body: { korisnickoIme, email, lozinka }
      })
      navigate('/login', { replace: true })
    } catch (err) {
      setGreska(err.message)
    }
  }

  return (
    <main className="sadrzaj uski-sadrzaj">
      <h1>Registracija</h1>
      {greska && <p className="poruka-greska">{greska}</p>}
      <form className="obrazac" onSubmit={posaljiRegistraciju}>
        <label>
          Korisničko ime
          <input
            type="text"
            value={korisnickoIme}
            onChange={(e) => setKorisnickoIme(e.target.value)}
            required
          />
        </label>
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
          Lozinka (min. 6 znakova)
          <input
            type="password"
            value={lozinka}
            onChange={(e) => setLozinka(e.target.value)}
            minLength={6}
            required
          />
        </label>
        <label>
          Ponovi lozinku
          <input
            type="password"
            value={ponoviLozinku}
            onChange={(e) => setPonoviLozinku(e.target.value)}
            minLength={6}
            required
          />
        </label>
        <button type="submit" className="gumb-glavni">Registriraj se</button>
      </form>
      <p className="pomocni-tekst">
        Već imaš račun? <Link to="/login">Prijavi se</Link>
      </p>
    </main>
  )
}
