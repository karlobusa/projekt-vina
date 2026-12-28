import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AuthContext } from '../context/authContext.js'

export function DetaljiVinarije() {
  const { id } = useParams()
  const { korisnik, zahtjev } = useContext(AuthContext)
  const navigate = useNavigate()
  const [vinarija, setVinarija] = useState(null)
  const [ucitavanje, setUcitavanje] = useState(true)
  const [greska, setGreska] = useState('')

  const jeAdmin = korisnik && korisnik.uloga === 'admin'

  useEffect(() => {
    let aktivno = true

    zahtjev(`/vinarije/${id}`)
      .then((podaci) => {
        if (aktivno) {
          setVinarija(podaci)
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

  async function obrisiVinariju() {
    if (!window.confirm('Jesi li siguran da želiš obrisati ovu vinariju?')) {
      return
    }

    setGreska('')
    try {
      await zahtjev(`/vinarije/${id}`, { method: 'DELETE' })
      navigate('/vinarije', { replace: true })
    } catch (err) {
      setGreska(err.message)
    }
  }

  return (
    <main className="sadrzaj">
      <p><Link to="/vinarije">← Povratak na vinarije</Link></p>
      {ucitavanje && <p>Učitavanje…</p>}
      {greska && <p className="poruka-greska">{greska}</p>}
      {vinarija && (
        <article className="detalji-kartica">
          <h1>{vinarija.naziv}</h1>
          {vinarija.logoUrl && (
            <img className="vinarija-logo" src={vinarija.logoUrl} alt={`Logo ${vinarija.naziv}`} />
          )}
          <p className="opis-teksta">{vinarija.opis}</p>
          <ul className="lista-detalja">
            <li><strong>Država:</strong> {vinarija.drzava}</li>
            <li><strong>Godina osnivanja:</strong> {vinarija.godinaOsnivanja}.</li>
          </ul>

          {jeAdmin && (
            <div className="akcije-red">
              <Link className="gumb-glavni" to={`/vinarije/${vinarija._id}/uredi`}>Uredi</Link>
              <button type="button" className="gumb-opasnost" onClick={obrisiVinariju}>
                Obriši
              </button>
            </div>
          )}

          <h2>Vina ove vinarije</h2>
          {vinarija.vina && vinarija.vina.length > 0 ? (
            <ul className="lista-stavki">
              {vinarija.vina.map((vino) => (
                <li key={vino._id} className="kartica-stavke">
                  <Link className="naziv-veza" to={`/vina/${vino._id}`}>
                    {vino.naziv}
                  </Link>
                  <span className="meta-podaci">
                    {vino.vrsta} · {vino.sorta} · berba {vino.berba}.
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>Ova vinarija trenutno nema unesenih vina.</p>
          )}
        </article>
      )}
    </main>
  )
}
