const mongoose = require('mongoose')

const vinarijaSchema = new mongoose.Schema({
  naziv: { type: String, required: true, unique: true, trim: true },
  godinaOsnivanja: { type: Number, required: true },
  drzava: { type: String, required: true, trim: true },
  opis: { type: String, required: true, trim: true },
  logoUrl: { type: String, default: '', trim: true }
})

module.exports = mongoose.model('Vinarija', vinarijaSchema, 'vinarije')
