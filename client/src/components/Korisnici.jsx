import { useCallback, useContext, useEffect, useState } from 'react'
import { AuthContext } from '../context/authContext.js'

export function Korisnici() {
  const { korisnik: trenutniKorisnik, zahtjev } = useContext(AuthContext)
  const [korisnici, setKorisnici] = useState([])
  const [korisnickoIme, setKorisnickoIme] = useState('')
  const [email, setEmail] = useState('')
  const [lozinka, setLozinka] = useState('')
  const [uloga, setUloga] = useState('korisnik')
  const [greska, setGreska] = useState('')

  const ucitajKorisnike = useCallback(async () => {
    try {
      const podaci = await zahtjev('/korisnici')
      setKorisnici(podaci)
    } catch (err) {
      setGreska(err.message)
    }
  }, [zahtjev])

  useEffect(() => {
    let aktivno = true

    zahtjev('/korisnici')
      .then((podaci) => {
        if (aktivno) setKorisnici(podaci)
      })
      .catch((err) => {
        if (aktivno) setGreska(err.message)
      })

    return () => {
      aktivno = false
    }
  }, [zahtjev])

  async function dodajKorisnika(event) {
    event.preventDefault()
    setGreska('')

    try {
      await zahtjev('/korisnici', {
        method: 'POST',
        body: { korisnickoIme, email, lozinka, uloga }
      })
      setKorisnickoIme('')
      setEmail('')
      setLozinka('')
      setUloga('korisnik')
      await ucitajKorisnike()
    } catch (err) {
      setGreska(err.message)
    }
  }

  async function promijeniUlogu(k) {
    setGreska('')
    const novaUloga = k.uloga === 'admin' ? 'korisnik' : 'admin'

    try {
      await zahtjev(`/korisnici/${k._id}`, {
        method: 'PUT',
        body: { uloga: novaUloga }
      })
      await ucitajKorisnike()
    } catch (err) {
      setGreska(err.message)
    }
  }

  async function obrisiKorisnika(k) {
    if (!window.confirm(`Obrisati korisnika ${k.korisnickoIme}?`)) {
      return
    }
    setGreska('')

    try {
      await zahtjev(`/korisnici/${k._id}`, { method: 'DELETE' })
      await ucitajKorisnike()
    } catch (err) {
      setGreska(err.message)
    }
  }

  return (
    <main className="sadrzaj">
      <h1>Upravljanje korisnicima</h1>
      {greska && <p className="poruka-greska">{greska}</p>}

      <section className="detalji-kartica">
        <h2>Dodaj korisnika</h2>
        <form className="obrazac-red" onSubmit={dodajKorisnika}>
          <input
            type="text"
            placeholder="Korisničko ime"
            value={korisnickoIme}
            onChange={(e) => setKorisnickoIme(e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Lozinka (min. 6)"
            value={lozinka}
            onChange={(e) => setLozinka(e.target.value)}
            minLength={6}
            required
          />
          <select value={uloga} onChange={(e) => setUloga(e.target.value)}>
            <option value="korisnik">korisnik</option>
            <option value="admin">admin</option>
          </select>
          <button type="submit" className="gumb-glavni">Dodaj</button>
        </form>
      </section>

      <table className="tablica">
        <thead>
          <tr>
            <th>Korisničko ime</th>
            <th>Email</th>
            <th>Uloga</th>
            <th>Akcije</th>
          </tr>
        </thead>
        <tbody>
          {korisnici.map((k) => {
            const jeTrenutni = trenutniKorisnik && trenutniKorisnik.id === String(k._id)
            return (
              <tr key={k._id}>
                <td>{k.korisnickoIme}</td>
                <td>{k.email}</td>
                <td>{k.uloga}</td>
                <td className="akcije-red">
                  <button type="button" onClick={() => promijeniUlogu(k)}>
                    {k.uloga === 'admin' ? 'Spusti u korisnika' : 'Postavi za admina'}
                  </button>
                  <button
                    type="button"
                    className="gumb-opasnost"
                    disabled={jeTrenutni}
                    onClick={() => obrisiKorisnika(k)}
                  >
                    Obriši
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </main>
  )
}
