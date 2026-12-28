const mongoose = require('mongoose')

const korisnikSchema = new mongoose.Schema({
  korisnickoIme: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  lozinkaHash: { type: String, required: true },
  uloga: { type: String, enum: ['admin', 'korisnik'], default: 'korisnik' }
})

module.exports = mongoose.model('Korisnik', korisnikSchema, 'korisnici')
