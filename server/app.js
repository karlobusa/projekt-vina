const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')

const authRoutes = require('./routes/auth')
const vinaRoutes = require('./routes/vina')
const vinarijeRoutes = require('./routes/vinarije')
const korisniciRoutes = require('./routes/korisnici')

const PORT = Number(process.env.PORT) || 3001
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/npwa_projekt'

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/vina', vinaRoutes)
app.use('/api/vinarije', vinarijeRoutes)
app.use('/api/korisnici', korisniciRoutes)

app.use((req, res) => {
  return res.status(404).json({ poruka: 'Tražena ruta ne postoji.' })
})

app.use((err, req, res, next) => {
  void next

  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ poruka: 'Neispravan JSON u tijelu zahtjeva.' })
  }

  if (err && err.name === 'ValidationError') {
    return res.status(400).json({ poruka: 'Nedostaju obavezna ili valjana polja.' })
  }

  if (err && err.code === 11000) {
    return res.status(409).json({ poruka: 'Zapis s tom jedinstvenom vrijednošću već postoji.' })
  }

  console.error('Neočekivana greška na poslužitelju:', err)
  return res.status(500).json({ poruka: 'Dogodila se pogreška na poslužitelju.' })
})

mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log('MongoDB baza npwa_projekt je povezana')
    app.listen(PORT, '127.0.0.1', () => {
      console.log(`API za projekt radi na http://127.0.0.1:${PORT}`)
    })
  })
  .catch((greska) => {
    console.error('Povezivanje s MongoDB-om nije uspjelo:', greska.message)
    process.exitCode = 1
  })
