import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AuthContext } from '../context/authContext.js'

function formatirajCijenu(cijena) {
  return `${Number(cijena).toFixed(2).replace('.', ',')} €`
}

export function DetaljiVina() {
  const { id } = useParams()
  const { korisnik, zahtjev } = useContext(AuthContext)
  const navigate = useNavigate()
  const [vino, setVino] = useState(null)
  const [ucitavanje, setUcitavanje] = useState(true)
  const [greska, setGreska] = useState('')

  const jeAdmin = korisnik && korisnik.uloga === 'admin'

  useEffect(() => {
    let aktivno = true

    zahtjev(`/vina/${id}`)
      .then((podaci) => {
        if (aktivno) {
          setVino(podaci)
          setUcitavanje(false)
        }
      })
      .catch((err) => {
        if (aktivno) {
          setGreska(err.message)
          setUcitavanje(false)
        }
      })

    return () => {
      aktivno = false
    }
  }, [id, zahtjev])

  async function obrisiVino() {
    if (!window.confirm('Jesi li siguran da želiš obrisati ovo vino?')) {
      return
    }

    setGreska('')
    try {
      await zahtjev(`/vina/${id}`, { method: 'DELETE' })
      navigate('/', { replace: true })
    } catch (err) {
      setGreska(err.message)
    }
  }

  return (
    <main className="sadrzaj">
      <p><Link to="/">← Povratak na popis vina</Link></p>
      {ucitavanje && <p>Učitavanje…</p>}
      {greska && <p className="poruka-greska">{greska}</p>}
      {vino && (
        <article className="detalji-kartica">
          <h1>{vino.naziv}</h1>
          <p className="opis-teksta">{vino.opis}</p>
          <ul className="lista-detalja">
            <li>
              <strong>Vinarija:</strong>{' '}
              {vino.vinarija ? (
                <Link to={`/vinarije/${vino.vinarija._id}`}>{vino.vinarija.naziv}</Link>
              ) : 'Nepoznata'}
            </li>
            <li><strong>Vrsta (boja):</strong> {vino.vrsta}</li>
            <li><strong>Sorta:</strong> {vino.sorta}</li>
            <li><strong>Berba:</strong> {vino.berba}.</li>
            <li><strong>Alkohol:</strong> {vino.alkohol} %</li>
            <li><strong>Cijena:</strong> {formatirajCijenu(vino.cijena)}</li>
          </ul>
          {jeAdmin && (
            <div className="akcije-red">
              <Link className="gumb-glavni" to={`/vina/${vino._id}/uredi`}>Uredi</Link>
              <button type="button" className="gumb-opasnost" onClick={obrisiVino}>
                Obriši
              </button>
            </div>
          )}
        </article>
      )}
    </main>
  )
}
