import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../context/authContext.js'

export function ListaVinarija() {
  const { zahtjev } = useContext(AuthContext)
  const [vinarije, setVinarije] = useState([])
  const [ucitavanje, setUcitavanje] = useState(true)
  const [greska, setGreska] = useState('')

  useEffect(() => {
    let aktivno = true

    zahtjev('/vinarije')
      .then((podaci) => {
        if (aktivno) {
          setVinarije(podaci)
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
  }, [zahtjev])

  return (
    <main className="sadrzaj">
      <h1>Vinarije</h1>
      {ucitavanje && <p>Učitavanje vinarija…</p>}
      {greska && <p className="poruka-greska">{greska}</p>}
      {!ucitavanje && !greska && vinarije.length === 0 && (
        <p>Trenutno nema unesenih vinarija.</p>
      )}
      <ul className="lista-stavki">
        {vinarije.map((v) => (
          <li key={v._id} className="kartica-stavke">
            <Link className="naziv-veza" to={`/vinarije/${v._id}`}>
              {v.naziv}
            </Link>
            <span className="meta-podaci">
              {v.drzava} · osnovana {v.godinaOsnivanja}.
            </span>
          </li>
        ))}
      </ul>
    </main>
  )
}
