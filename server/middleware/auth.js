const jwt = require('jsonwebtoken')
const Korisnik = require('../models/Korisnik')

const JWT_SECRET = process.env.JWT_SECRET || 'npwa-projekt-lokalna-tajna-2027'

function potpisiToken(korisnik) {
  return jwt.sign(
    { sub: String(korisnik._id), uloga: korisnik.uloga },
    JWT_SECRET,
    { expiresIn: '8h' }
  )
}

async function provjeriToken(req, res, next) {
  const zaglavlje = req.header('authorization')
  if (!zaglavlje || !zaglavlje.startsWith('Bearer ')) {
    return res.status(401).json({ poruka: 'Nedostaje autentikacijski token.' })
  }

  const token = zaglavlje.slice(7).trim()
  if (!token) {
    return res.status(401).json({ poruka: 'Nedostaje autentikacijski token.' })
  }

  let payload
  try {
    payload = jwt.verify(token, JWT_SECRET)
  } catch {
    return res.status(401).json({ poruka: 'Token nije valjan ili je istekao.' })
  }

  if (!payload || !payload.sub) {
    return res.status(401).json({ poruka: 'Token nije valjan.' })
  }

  const korisnik = await Korisnik.findById(payload.sub).select('-lozinkaHash').lean()
  if (!korisnik) {
    return res.status(401).json({ poruka: 'Korisnik više ne postoji.' })
  }

  req.korisnik = korisnik
  return next()
}

function samoAdmin(req, res, next) {
  if (!req.korisnik || req.korisnik.uloga !== 'admin') {
    return res.status(403).json({ poruka: 'Dozvoljeno samo administratoru.' })
  }

  return next()
}

module.exports = { potpisiToken, provjeriToken, samoAdmin }
