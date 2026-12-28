const express = require('express')
const mongoose = require('mongoose')
const Vinarija = require('../models/Vinarija')
const Vino = require('../models/Vino')
const { provjeriToken, samoAdmin } = require('../middleware/auth')

const router = express.Router()

router.use(provjeriToken)

router.get('/', async (req, res) => {
  const vinarije = await Vinarija.find().lean()
  vinarije.sort((a, b) => a.naziv.localeCompare(b.naziv, 'hr'))

  return res.status(200).json(vinarije)
})

router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ poruka: 'Neispravan identifikator.' })
  }

  const vinarija = await Vinarija.findById(req.params.id).lean()
  if (!vinarija) {
    return res.status(404).json({ poruka: 'Vinarija nije pronađena.' })
  }

  const vina = await Vino.find({ vinarija: req.params.id }).lean()
  vina.sort((a, b) => a.naziv.localeCompare(b.naziv, 'hr'))

  return res.status(200).json({ ...vinarija, vina })
})

router.post('/', samoAdmin, async (req, res) => {
  const { naziv, godinaOsnivanja, drzava, opis, logoUrl } = req.body

  const novaVinarija = await Vinarija.create({
    naziv,
    godinaOsnivanja: Number(godinaOsnivanja),
    drzava,
    opis,
    logoUrl: logoUrl || ''
  })

  return res.status(201).json(novaVinarija)
})

router.put('/:id', samoAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ poruka: 'Neispravan identifikator.' })
  }

  const { naziv, godinaOsnivanja, drzava, opis, logoUrl } = req.body
  const izmjene = {}
  if (naziv !== undefined) izmjene.naziv = naziv
  if (godinaOsnivanja !== undefined) izmjene.godinaOsnivanja = Number(godinaOsnivanja)
  if (drzava !== undefined) izmjene.drzava = drzava
  if (opis !== undefined) izmjene.opis = opis
  if (logoUrl !== undefined) izmjene.logoUrl = logoUrl

  const azurirana = await Vinarija.findByIdAndUpdate(
    req.params.id,
    izmjene,
    { new: true, runValidators: true }
  ).lean()

  if (!azurirana) {
    return res.status(404).json({ poruka: 'Vinarija nije pronađena.' })
  }

  return res.status(200).json(azurirana)
})

router.delete('/:id', samoAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ poruka: 'Neispravan identifikator.' })
  }

  const vinarija = await Vinarija.findById(req.params.id).lean()
  if (!vinarija) {
    return res.status(404).json({ poruka: 'Vinarija nije pronađena.' })
  }

  const brojVina = await Vino.countDocuments({ vinarija: req.params.id })
  if (brojVina > 0) {
    return res.status(409).json({
      poruka: 'Vinarija se ne može obrisati jer postoje vina povezana s njom.'
    })
  }

  await Vinarija.findByIdAndDelete(req.params.id)
  return res.status(200).json({ poruka: 'Vinarija je obrisana.' })
})

module.exports = router
