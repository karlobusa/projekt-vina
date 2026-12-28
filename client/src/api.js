export const API = 'http://127.0.0.1:3001/api'

export async function apiFetch(putanja, opcije = {}, priNevaljanomTokenu) {
  const zaglavlja = { ...(opcije.headers || {}) }
  const spremljeniToken = localStorage.getItem('token')

  if (spremljeniToken && !zaglavlja.Authorization) {
    zaglavlja.Authorization = `Bearer ${spremljeniToken}`
  }

  let tijelo = opcije.body
  if (tijelo !== undefined && typeof tijelo !== 'string') {
    zaglavlja['Content-Type'] = 'application/json'
    tijelo = JSON.stringify(tijelo)
  }

  const odgovor = await fetch(`${API}${putanja}`, {
    ...opcije,
    headers: zaglavlja,
    body: tijelo
  })

  let podaci
  try {
    podaci = await odgovor.json()
  } catch {
    podaci = null
  }

  if (odgovor.status === 401 && putanja !== '/auth/login') {
    localStorage.removeItem('token')
    localStorage.removeItem('korisnik')
    if (priNevaljanomTokenu) {
      priNevaljanomTokenu()
    }
    const greska = new Error((podaci && podaci.poruka) || 'Sesija je istekla. Prijavi se ponovno.')
    greska.status = 401
    throw greska
  }

  if (!odgovor.ok) {
    const greska = new Error((podaci && podaci.poruka) || 'Zahtjev nije uspio.')
    greska.status = odgovor.status
    throw greska
  }

  return podaci
}
