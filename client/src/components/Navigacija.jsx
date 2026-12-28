import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../context/authContext.js'

export function Navigacija() {
  const { token, korisnik } = useContext(AuthContext)
  const jeAdmin = korisnik && korisnik.uloga === 'admin'

  return (
    <nav className="navigacija" aria-label="Glavna navigacija">
      <div className="nav-grupa">
        {token ? (
          <>
            <Link to="/">Vina</Link>
            <Link to="/vinarije">Vinarije</Link>
            {jeAdmin && (
              <>
                <Link to="/vina/novo">Novo vino</Link>
                <Link to="/vinarije/nova">Nova vinarija</Link>
                <Link to="/korisnici">Korisnici</Link>
              </>
            )}
          </>
        ) : (
          <span className="nav-naslov">Katalog dalmatinskih vina</span>
        )}
      </div>

      <div className="nav-grupa">
        {token ? (
          <>
            <span className="korisnik-oznaka">
              {korisnik ? `${korisnik.korisnickoIme} (${korisnik.uloga})` : ''}
            </span>
            <Link className="nav-gumb" to="/logout">Logout</Link>
          </>
        ) : (
          <>
            <Link className="nav-gumb" to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  )
}
