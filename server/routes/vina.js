const express = require('express')
const mongoose = require('mongoose')
const Vino = require('../models/Vino')
const Vinarija = require('../models/Vinarija')
const { provjeriToken, samoAdmin } = require('../middleware/auth')

const router = express.Router()

router.use(provjeriToken)

function usporediVina(a, b) {
  const vinarijaA = a.vinarija ? a.vinarija.naziv : ''
  const vinarijaB = b.vinarija ? b.vinarija.naziv : ''
  const poVinariji = vinarijaA.localeCompare(vinarijaB, 'hr')
  if (poVinariji !== 0) {
    return poVinariji
  }
  return a.naziv.localeCompare(b.naziv, 'hr')
}

router.get('/', async (req, res) => {
  const filter = {}

  if (req.query.vinarija) {
    if (!mongoose.isValidObjectId(req.query.vinarija)) {
      return res.status(400).json({ poruka: 'Neispravan identifikator vinarije.' })
    }
    filter.vinarija = req.query.vinarija
  }

  if (req.query.vrsta) {
    filter.vrsta = req.query.vrsta
  }

  const vina = await Vino.find(filter).populate('vinarija').lean()
  vina.sort(usporediVina)

  return res.status(200).json(vina)
})

router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ poruka: 'Neispravan identifikator.' })
  }

  const vino = await Vino.findById(req.params.id).populate('vinarija').lean()
  if (!vino) {
    return res.status(404).json({ poruka: 'Vino nije pronađeno.' })
  }

  return res.status(200).json(vino)
})

router.post('/', samoAdmin, async (req, res) => {
  const { naziv, cijena, alkohol, vrsta, sorta, berba, opis, vinarija } = req.body

  if (!vinarija || !mongoose.isValidObjectId(vinarija)) {
    return res.status(400).json({ poruka: 'Odabrana vinarija nije valjana.' })
  }

  const postojecaVinarija = await Vinarija.findById(vinarija).lean()
  if (!postojecaVinarija) {
    return res.status(400).json({ poruka: 'Odabrana vinarija ne postoji.' })
  }

  const novoVino = await Vino.create({
    naziv,
    cijena: Number(cijena),
    alkohol: Number(alkohol),
    vrsta,
    sorta,
    berba: Number(berba),
    opis,
    vinarija
  })

  const sVinarijom = await Vino.findById(novoVino._id).populate('vinarija').lean()
  return res.status(201).json(sVinarijom)
})

router.put('/:id', samoAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ poruka: 'Neispravan identifikator.' })
  }

  const { naziv, cijena, alkohol, vrsta, sorta, berba, opis, vinarija } = req.body

  if (vinarija !== undefined) {
    if (!mongoose.isValidObjectId(vinarija)) {
      return res.status(400).json({ poruka: 'Odabrana vinarija nije valjana.' })
    }
    const postojecaVinarija = await Vinarija.findById(vinarija).lean()
    if (!postojecaVinarija) {
      return res.status(400).json({ poruka: 'Odabrana vinarija ne postoji.' })
    }
  }

  const izmjene = {}
  if (naziv !== undefined) izmjene.naziv = naziv
  if (cijena !== undefined) izmjene.cijena = Number(cijena)
  if (alkohol !== undefined) izmjene.alkohol = Number(alkohol)
  if (vrsta !== undefined) izmjene.vrsta = vrsta
  if (sorta !== undefined) izmjene.sorta = sorta
  if (berba !== undefined) izmjene.berba = Number(berba)
  if (opis !== undefined) izmjene.opis = opis
  if (vinarija !== undefined) izmjene.vinarija = vinarija

  const azurirano = await Vino.findByIdAndUpdate(
    req.params.id,
    izmjene,
    { new: true, runValidators: true }
  ).populate('vinarija').lean()

  if (!azurirano) {
    return res.status(404).json({ poruka: 'Vino nije pronađeno.' })
  }

  return res.status(200).json(azurirano)
})

router.delete('/:id', samoAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ poruka: 'Neispravan identifikator.' })
  }

  const obrisano = await Vino.findByIdAndDelete(req.params.id).lean()
  if (!obrisano) {
    return res.status(404).json({ poruka: 'Vino nije pronađeno.' })
  }

  return res.status(200).json({ poruka: 'Vino je obrisano.' })
})

module.exports = router
