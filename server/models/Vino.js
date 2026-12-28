const mongoose = require('mongoose')

const vinoSchema = new mongoose.Schema({
  naziv: { type: String, required: true, trim: true },
  cijena: { type: Number, required: true, min: 0 },
  alkohol: { type: Number, required: true, min: 0 },
  vrsta: { type: String, required: true, trim: true },
  sorta: { type: String, required: true, trim: true },
  berba: { type: Number, required: true },
  opis: { type: String, required: true, trim: true },
  vinarija: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vinarija',
    required: true
  }
})

module.exports = mongoose.model('Vino', vinoSchema, 'vina')
