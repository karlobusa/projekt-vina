const express = require('express')
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const Korisnik = require('../models/Korisnik')
const { provjeriToken, samoAdmin } = require('../middleware/auth')

const router = express.Router()

router.use(provjeriToken, samoAdmin)

router.get('/', async (req, res) => {
  const korisnici = await Korisnik.find().select('-lozinkaHash').lean()
  korisnici.sort((a, b) => a.korisnickoIme.localeCompare(b.korisnickoIme, 'hr'))

  return res.status(200).json(korisnici)
})

router.post('/', async (req, res) => {
  const korisnickoIme = String(req.body.korisnickoIme || '').trim()
  const email = String(req.body.email || '').trim().toLowerCase()
  const lozinka = String(req.body.lozinka || '')
  const uloga = req.body.uloga === 'admin' ? 'admin' : 'korisnik'

  if (!korisnickoIme || !email || !lozinka) {
    return res.status(400).json({ poruka: 'Korisničko ime, email i lozinka su obavezni.' })
  }

  if (lozinka.length < 6) {
    return res.status(400).json({ poruka: 'Lozinka mora imati najmanje 6 znakova.' })
  }

  const lozinkaHash = await bcrypt.hash(lozinka, 10)
  const noviKorisnik = await Korisnik.create({
    korisnickoIme,
    email,
    lozinkaHash,
    uloga
  })

  return res.status(201).json({
    _id: noviKorisnik._id,
    korisnickoIme: noviKorisnik.korisnickoIme,
    email: noviKorisnik.email,
    uloga: noviKorisnik.uloga
  })
})

router.put('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ poruka: 'Neispravan identifikator.' })
  }

  const postojeci = await Korisnik.findById(req.params.id).lean()
  if (!postojeci) {
    return res.status(404).json({ poruka: 'Korisnik nije pronađen.' })
  }

  const izmjene = {}
  if (req.body.korisnickoIme !== undefined) {
    izmjene.korisnickoIme = String(req.body.korisnickoIme).trim()
  }
  if (req.body.email !== undefined) {
    izmjene.email = String(req.body.email).trim().toLowerCase()
  }
  if (req.body.uloga !== undefined) {
    if (req.body.uloga !== 'admin' && req.body.uloga !== 'korisnik') {
      return res.status(400).json({ poruka: 'Neispravna uloga korisnika.' })
    }
    if (postojeci.uloga === 'admin' && req.body.uloga === 'korisnik') {
      const brojAdmina = await Korisnik.countDocuments({ uloga: 'admin' })
      if (brojAdmina <= 1) {
        return res.status(400).json({
          poruka: 'U sustavu mora ostati barem jedan administrator.'
        })
      }
    }
    izmjene.uloga = req.body.uloga
  }

  const azurirani = await Korisnik.findByIdAndUpdate(
    req.params.id,
    izmjene,
    { new: true, runValidators: true }
  ).select('-lozinkaHash').lean()

  return res.status(200).json(azurirani)
})

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ poruka: 'Neispravan identifikator.' })
  }

  if (String(req.korisnik._id) === req.params.id) {
    return res.status(400).json({ poruka: 'Administrator ne može obrisati vlastiti račun.' })
  }

  const postojeci = await Korisnik.findById(req.params.id).lean()
  if (!postojeci) {
    return res.status(404).json({ poruka: 'Korisnik nije pronađen.' })
  }

  if (postojeci.uloga === 'admin') {
    const brojAdmina = await Korisnik.countDocuments({ uloga: 'admin' })
    if (brojAdmina <= 1) {
      return res.status(400).json({
        poruka: 'U sustavu mora ostati barem jedan administrator.'
      })
    }
  }

  await Korisnik.findByIdAndDelete(req.params.id)
  return res.status(200).json({ poruka: 'Korisnik je obrisan.' })
})

module.exports = router
