import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../context/authContext.js'

function formatirajCijenu(cijena) {
  return `${Number(cijena).toFixed(2).replace('.', ',')} €`
}

function grupirajPoVinariji(vina) {
  const grupe = []
  const mapa = new Map()

  for (const vino of vina) {
    const idVinarije = vino.vinarija ? vino.vinarija._id : 'nepoznato'
    const nazivVinarije = vino.vinarija ? vino.vinarija.naziv : 'Nepoznata vinarija'

    if (!mapa.has(idVinarije)) {
      const novaGrupa = { id: idVinarije, naziv: nazivVinarije, vina: [] }
      mapa.set(idVinarije, novaGrupa)
      grupe.push(novaGrupa)
    }
    mapa.get(idVinarije).vina.push(vino)
  }

  return grupe
}

export function ListaVina() {
  const { zahtjev } = useContext(AuthContext)
  const [vina, setVina] = useState([])
  const [ucitavanje, setUcitavanje] = useState(true)
  const [greska, setGreska] = useState('')

  useEffect(() => {
    let aktivno = true

    zahtjev('/vina')
      .then((podaci) => {
        if (aktivno) {
          setVina(podaci)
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

  const grupe = grupirajPoVinariji(vina)

  return (
    <main className="sadrzaj">
      <h1>Katalog dalmatinskih vina</h1>
      {ucitavanje && <p>Učitavanje vina…</p>}
      {greska && <p className="poruka-greska">{greska}</p>}
      {!ucitavanje && !greska && grupe.length === 0 && (
        <p>Trenutno nema unesenih vina.</p>
      )}
      {grupe.map((grupa) => (
        <section key={grupa.id} className="grupa-vinarije">
          <h2>
            <Link to={`/vinarije/${grupa.id}`}>{grupa.naziv}</Link>
          </h2>
          <ul className="lista-stavki">
            {grupa.vina.map((vino) => (
              <li key={vino._id} className="kartica-stavke">
                <Link className="naziv-veza" to={`/vina/${vino._id}`}>
                  {vino.naziv}
                </Link>
                <span className="meta-podaci">
                  {vino.vrsta} · {vino.sorta} · {vino.alkohol} % · {formatirajCijenu(vino.cijena)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
