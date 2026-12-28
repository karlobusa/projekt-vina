const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const Vinarija = require('./models/Vinarija')
const Vino = require('./models/Vino')
const Korisnik = require('./models/Korisnik')

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/npwa_projekt'

const POCETNE_VINARIJE = [
  {
    naziv: 'Bire',
    godinaOsnivanja: 1998,
    drzava: 'Hrvatska',
    opis: 'Obiteljska vinarija iz Lumbarde na otoku Korčuli poznata po autohtonim dalmatinskim sortama.',
    logoUrl: ''
  },
  {
    naziv: 'Gracin',
    godinaOsnivanja: 2002,
    drzava: 'Hrvatska',
    opis: 'Vinarija iz okolice Primoštena posvećena tradicionalnom uzgoju sorte babić na kamenitim položajima.',
    logoUrl: ''
  },
  {
    naziv: 'Grgić',
    godinaOsnivanja: 1996,
    drzava: 'Hrvatska',
    opis: 'Vinarija u Trsteniku na Pelješcu koju je osnovao Miljenko Grgić s naglaskom na pošip i plavac mali.',
    logoUrl: ''
  },
  {
    naziv: 'Krajančić',
    godinaOsnivanja: 1995,
    drzava: 'Hrvatska',
    opis: 'Vinarija iz Zavalatice na Korčuli poznata po svježim i aromatičnim vinima sorte pošip.',
    logoUrl: ''
  },
  {
    naziv: 'Matuško',
    godinaOsnivanja: 1997,
    drzava: 'Hrvatska',
    opis: 'Vinarija iz Potomja na Pelješcu s dugom tradicijom proizvodnje dalmatinskih bijelih i crnih vina.',
    logoUrl: ''
  },
  {
    naziv: 'Testament',
    godinaOsnivanja: 2017,
    drzava: 'Hrvatska',
    opis: 'Ekološka vinarija iz Jadrtovca pokraj Šibenika usmjerena na izvorne sorte poput babića.',
    logoUrl: ''
  },
  {
    naziv: 'Zure',
    godinaOsnivanja: 1996,
    drzava: 'Hrvatska',
    opis: 'Obiteljska vinarija iz Lumbarde na Korčuli prepoznatljiva po sorti grk.',
    logoUrl: ''
  }
]

const POCETNA_VINA = [
  {
    naziv: 'Grgić Pošip',
    cijena: 26.98,
    alkohol: 13.5,
    vrsta: 'Bijelo',
    sorta: 'Pošip',
    berba: 2024,
    opis: 'Pošip proizveden u Trsteniku na Pelješcu. Boca 0,75 l.',
    vinarijaNaziv: 'Grgić'
  },
  {
    naziv: 'Zure Grk',
    cijena: 29.85,
    alkohol: 13.5,
    vrsta: 'Bijelo',
    sorta: 'Grk',
    berba: 2025,
    opis: 'Grk iz Lumbarde na Korčuli. Boca 0,75 l.',
    vinarijaNaziv: 'Zure'
  },
  {
    naziv: 'Grgić Plavac mali',
    cijena: 36.6,
    alkohol: 16.0,
    vrsta: 'Crno',
    sorta: 'Plavac mali',
    berba: 2021,
    opis: 'Dalmatinski plavac mali. Boca 0,75 l.',
    vinarijaNaziv: 'Grgić'
  },
  {
    naziv: 'Testament Babić',
    cijena: 16.0,
    alkohol: 13.5,
    vrsta: 'Crno',
    sorta: 'Babić',
    berba: 2022,
    opis: 'Dalmatinski babić. Boca 0,75 l.',
    vinarijaNaziv: 'Testament'
  },
  {
    naziv: 'Krajančić Pošip Intrada',
    cijena: 20.7,
    alkohol: 13.0,
    vrsta: 'Bijelo',
    sorta: 'Pošip',
    berba: 2025,
    opis: 'Voćni pošip sa svježom kiselošću. Boca 0,75 l.',
    vinarijaNaziv: 'Krajančić'
  },
  {
    naziv: 'Matuško Grk',
    cijena: 24.95,
    alkohol: 13.0,
    vrsta: 'Bijelo',
    sorta: 'Grk',
    berba: 2025,
    opis: 'Bijelo vino od dalmatinske sorte grk. Boca 0,75 l.',
    vinarijaNaziv: 'Matuško'
  },
  {
    naziv: 'Bire Plavac mali',
    cijena: 25.0,
    alkohol: 13.5,
    vrsta: 'Crno',
    sorta: 'Plavac mali',
    berba: 2022,
    opis: 'Dalmatinski plavac mali. Boca 0,75 l.',
    vinarijaNaziv: 'Bire'
  },
  {
    naziv: 'Gracin Babić',
    cijena: 37.6,
    alkohol: 14.5,
    vrsta: 'Crno',
    sorta: 'Babić',
    berba: 2021,
    opis: 'Crno vino od dalmatinske sorte babić. Boca 0,75 l.',
    vinarijaNaziv: 'Gracin'
  }
]

async function napuniBazu() {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 })

  const mapaVinarija = {}
  for (const podaci of POCETNE_VINARIJE) {
    const vinarija = await Vinarija.findOneAndUpdate(
      { naziv: podaci.naziv },
      podaci,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )
    mapaVinarija[vinarija.naziv] = vinarija._id
  }

  for (const vino of POCETNA_VINA) {
    const vinarijaId = mapaVinarija[vino.vinarijaNaziv]
    await Vino.findOneAndUpdate(
      { naziv: vino.naziv, vinarija: vinarijaId },
      {
        naziv: vino.naziv,
        cijena: vino.cijena,
        alkohol: vino.alkohol,
        vrsta: vino.vrsta,
        sorta: vino.sorta,
        berba: vino.berba,
        opis: vino.opis,
        vinarija: vinarijaId
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )
  }

  const pocetniKorisnici = [
    {
      korisnickoIme: 'admin',
      email: 'admin@vina.hr',
      lozinkaHash: await bcrypt.hash('admin123', 10),
      uloga: 'admin'
    },
    {
      korisnickoIme: 'korisnik',
      email: 'korisnik@vina.hr',
      lozinkaHash: await bcrypt.hash('korisnik123', 10),
      uloga: 'korisnik'
    }
  ]

  for (const korisnik of pocetniKorisnici) {
    await Korisnik.findOneAndUpdate(
      { email: korisnik.email },
      korisnik,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )
  }

  const [brojVinarija, brojVina, brojKorisnika] = await Promise.all([
    Vinarija.countDocuments(),
    Vino.countDocuments(),
    Korisnik.countDocuments()
  ])

  console.log(
    `Baza npwa_projekt je napunjena: ${brojVinarija} vinarija, ${brojVina} vina, ${brojKorisnika} korisnika.`
  )

  await mongoose.disconnect()
}

napuniBazu().catch(async (greska) => {
  console.error('Greška pri punjenju baze:', greska.message)
  await mongoose.disconnect()
  process.exitCode = 1
})
