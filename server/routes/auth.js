const express = require('express')
const bcrypt = require('bcryptjs')
const Korisnik = require('../models/Korisnik')
const { potpisiToken } = require('../middleware/auth')

const router = express.Router()

router.post('/register', async (req, res) => {
  const korisnickoIme = String(req.body.korisnickoIme || '').trim()
  const email = String(req.body.email || '').trim().toLowerCase()
  const lozinka = String(req.body.lozinka || '')

  if (!korisnickoIme || !email || !lozinka) {
    return res.status(400).json({ poruka: 'Korisničko ime, email i lozinka su obavezni.' })
  }

  if (lozinka.length < 6) {
    return res.status(400).json({ poruka: 'Lozinka mora imati najmanje 6 znakova.' })
  }

  const postojeci = await Korisnik.findOne({
    $or: [{ email }, { korisnickoIme }]
  }).lean()

  if (postojeci) {
    return res.status(409).json({ poruka: 'Korisničko ime ili email je već zauzet.' })
  }

  const lozinkaHash = await bcrypt.hash(lozinka, 10)
  const noviKorisnik = await Korisnik.create({
    korisnickoIme,
    email,
    lozinkaHash,
    uloga: 'korisnik'
  })

  return res.status(201).json({
    id: String(noviKorisnik._id),
    korisnickoIme: noviKorisnik.korisnickoIme,
    email: noviKorisnik.email,
    uloga: noviKorisnik.uloga
  })
})

router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase()
  const lozinka = String(req.body.lozinka || '')

  if (!email || !lozinka) {
    return res.status(400).json({ poruka: 'Email i lozinka su obavezni.' })
  }

  const korisnik = await Korisnik.findOne({ email }).lean()
  if (!korisnik) {
    return res.status(401).json({ poruka: 'Neispravan email ili lozinka.' })
  }

  const ispravnaLozinka = await bcrypt.compare(lozinka, korisnik.lozinkaHash)
  if (!ispravnaLozinka) {
    return res.status(401).json({ poruka: 'Neispravan email ili lozinka.' })
  }

  const token = potpisiToken(korisnik)

  return res.status(200).json({
    token,
    korisnik: {
      id: String(korisnik._id),
      korisnickoIme: korisnik.korisnickoIme,
      email: korisnik.email,
      uloga: korisnik.uloga
    }
  })
})

router.post('/logout', (req, res) => {
  return res.status(200).json({ poruka: 'Odjava uspješna.' })
})

module.exports = router
