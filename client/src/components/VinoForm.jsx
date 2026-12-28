import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AuthContext } from '../context/authContext.js'

export function VinoForm() {
  const { id } = useParams()
  const jeUredivanje = Boolean(id)
  const { zahtjev } = useContext(AuthContext)
  const navigate = useNavigate()

  const [vinarije, setVinarije] = useState([])
  const [naziv, setNaziv] = useState('')
  const [cijena, setCijena] = useState('')
  const [alkohol, setAlkohol] = useState('')
  const [vrsta, setVrsta] = useState('Bijelo')
  const [sorta, setSorta] = useState('')
  const [berba, setBerba] = useState('')
  const [opis, setOpis] = useState('')
  const [vinarija, setVinarija] = useState('')
  const [greska, setGreska] = useState('')

  useEffect(() => {
    let aktivno = true

    async function ucitajPodatke() {
      try {
        const popisVinarija = await zahtjev('/vinarije')
        if (!aktivno) return
        setVinarije(popisVinarija)

        if (jeUredivanje) {
          const postojece = await zahtjev(`/vina/${id}`)
          if (!aktivno) return
          setNaziv(postojece.naziv)
          setCijena(String(postojece.cijena))
          setAlkohol(String(postojece.alkohol))
          setVrsta(postojece.vrsta)
          setSorta(postojece.sorta)
          setBerba(String(postojece.berba))
          setOpis(postojece.opis)
          setVinarija(postojece.vinarija ? postojece.vinarija._id : '')
        } else if (popisVinarija.length > 0) {
          setVinarija((trenutna) => trenutna || popisVinarija[0]._id)
        }
      } catch (err) {
        if (aktivno) {
          setGreska(err.message)
        }
      }
    }

    ucitajPodatke()
    return () => {
      aktivno = false
    }
  }, [id, jeUredivanje, zahtjev])

  async function spremiVino(event) {
    event.preventDefault()
    setGreska('')

    const tijelo = {
      naziv,
      cijena: Number(cijena),
      alkohol: Number(alkohol),
      vrsta,
      sorta,
      berba: Number(berba),
      opis,
      vinarija
    }

    try {
      const putanja = jeUredivanje ? `/vina/${id}` : '/vina'
      const metoda = jeUredivanje ? 'PUT' : 'POST'
      const spremljeno = await zahtjev(putanja, { method: metoda, body: tijelo })
      navigate(`/vina/${spremljeno._id}`)
    } catch (err) {
      setGreska(err.message)
    }
  }

  return (
    <main className="sadrzaj uski-sadrzaj">
      <p><Link to={jeUredivanje ? `/vina/${id}` : '/'}>← Povratak</Link></p>
      <h1>{jeUredivanje ? 'Uredi vino' : 'Novo vino'}</h1>
      {greska && <p className="poruka-greska">{greska}</p>}
      <form className="obrazac" onSubmit={spremiVino}>
        <label>
          Naziv
          <input type="text" value={naziv} onChange={(e) => setNaziv(e.target.value)} required />
        </label>
        <label>
          Vinarija
          <select value={vinarija} onChange={(e) => setVinarija(e.target.value)} required>
            <option value="">Odaberi vinariju…</option>
            {vinarije.map((v) => (
              <option key={v._id} value={v._id}>{v.naziv}</option>
            ))}
          </select>
        </label>
        <label>
          Vrsta (boja)
          <select value={vrsta} onChange={(e) => setVrsta(e.target.value)} required>
            <option value="Bijelo">Bijelo</option>
            <option value="Crno">Crno</option>
            <option value="Rosé">Rosé</option>
          </select>
        </label>
        <label>
          Sorta
          <input type="text" value={sorta} onChange={(e) => setSorta(e.target.value)} required />
        </label>
        <label>
          Berba (godina)
          <input type="number" value={berba} onChange={(e) => setBerba(e.target.value)} required />
        </label>
        <label>
          Cijena (€)
          <input
            type="number"
            step="0.01"
            min="0"
            value={cijena}
            onChange={(e) => setCijena(e.target.value)}
            required
          />
        </label>
        <label>
          Alkohol (%)
          <input
            type="number"
            step="0.1"
            min="0"
            value={alkohol}
            onChange={(e) => setAlkohol(e.target.value)}
            required
          />
        </label>
        <label>
          Opis
          <textarea rows={3} value={opis} onChange={(e) => setOpis(e.target.value)} required />
        </label>
        <button type="submit" className="gumb-glavni">
          {jeUredivanje ? 'Spremi izmjene' : 'Dodaj vino'}
        </button>
      </form>
    </main>
  )
}
