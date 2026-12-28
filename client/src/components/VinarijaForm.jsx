import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AuthContext } from '../context/authContext.js'

export function VinarijaForm() {
  const { id } = useParams()
  const jeUredivanje = Boolean(id)
  const { zahtjev } = useContext(AuthContext)
  const navigate = useNavigate()

  const [naziv, setNaziv] = useState('')
  const [godinaOsnivanja, setGodinaOsnivanja] = useState('')
  const [drzava, setDrzava] = useState('Hrvatska')
  const [opis, setOpis] = useState('')
  const [logoUrl, setLogoUrl] = useState('')
  const [greska, setGreska] = useState('')

  useEffect(() => {
    if (!jeUredivanje) return
    let aktivno = true

    zahtjev(`/vinarije/${id}`)
      .then((postojeca) => {
        if (!aktivno) return
        setNaziv(postojeca.naziv)
        setGodinaOsnivanja(String(postojeca.godinaOsnivanja))
        setDrzava(postojeca.drzava)
        setOpis(postojeca.opis)
        setLogoUrl(postojeca.logoUrl || '')
      })
      .catch((err) => {
        if (aktivno) {
          setGreska(err.message)
        }
      })

    return () => {
      aktivno = false
    }
  }, [id, jeUredivanje, zahtjev])

  async function spremiVinariju(event) {
    event.preventDefault()
    setGreska('')

    const tijelo = {
      naziv,
      godinaOsnivanja: Number(godinaOsnivanja),
      drzava,
      opis,
      logoUrl
    }

    try {
      const putanja = jeUredivanje ? `/vinarije/${id}` : '/vinarije'
      const metoda = jeUredivanje ? 'PUT' : 'POST'
      const spremljena = await zahtjev(putanja, { method: metoda, body: tijelo })
      navigate(`/vinarije/${spremljena._id}`)
    } catch (err) {
      setGreska(err.message)
    }
  }

  return (
    <main className="sadrzaj uski-sadrzaj">
      <p><Link to={jeUredivanje ? `/vinarije/${id}` : '/vinarije'}>← Povratak</Link></p>
      <h1>{jeUredivanje ? 'Uredi vinariju' : 'Nova vinarija'}</h1>
      {greska && <p className="poruka-greska">{greska}</p>}
      <form className="obrazac" onSubmit={spremiVinariju}>
        <label>
          Naziv
          <input type="text" value={naziv} onChange={(e) => setNaziv(e.target.value)} required />
        </label>
        <label>
          Godina osnivanja
          <input
            type="number"
            value={godinaOsnivanja}
            onChange={(e) => setGodinaOsnivanja(e.target.value)}
            required
          />
        </label>
        <label>
          Država
          <input type="text" value={drzava} onChange={(e) => setDrzava(e.target.value)} required />
        </label>
        <label>
          URL loga (opcionalno)
          <input type="url" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} />
        </label>
        <label>
          Opis
          <textarea rows={3} value={opis} onChange={(e) => setOpis(e.target.value)} required />
        </label>
        <button type="submit" className="gumb-glavni">
          {jeUredivanje ? 'Spremi izmjene' : 'Dodaj vinariju'}
        </button>
      </form>
    </main>
  )
}
