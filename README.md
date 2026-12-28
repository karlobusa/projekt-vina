# Katalog dalmatinskih vina — NPWA projekt (2026./2027.)

Obvezni dio projektnog zadatka iz kolegija Napredno programiranje web aplikacija: React klijent + Express 5 REST API + Mongoose 8 + MongoDB + JWT autentikacija i autorizacija po ulogama (`admin` i `korisnik`).

Projekt je potpuno odvojen od seminarskog rada (`03-express/rad/seminar-express`) i koristi zasebnu MongoDB bazu **`npwa_projekt`** u istom lokalnom Podman kontejneru `npwa-mongodb`.

---

## 1. Testni računi (nakon `npm run seed`)

| Uloga | Korisničko ime | Email | Lozinka | Ovlasti |
| --- | --- | --- | --- | --- |
| Administrator | `admin` | `admin@vina.hr` | `admin123` | Pregled + CRUD nad vinima, vinarijama i korisnicima |
| Obični korisnik | `korisnik` | `korisnik@vina.hr` | `korisnik123` | Samo pregled vina i vinarija |

---

## 2. Pokretanje aplikacije

> **Napomena o portovima:** Projekt koristi port **3001** za Express API i **5173** za Parcel klijent — isto kao i seminarski zadatak. Ako ti je seminarski server ili klijent otvoren u drugom terminalu, prvo ga ugasi tipkama `Ctrl+C`.

### Korak 1 — Pokreni MongoDB kontejner (`npwa-mongodb`)
```sh
podman start npwa-mongodb
podman exec npwa-mongodb mongosh --quiet --eval 'db.adminCommand({ ping: 1 })'
```
Očekivani ispis pinga: `{ ok: 1 }`.

### Korak 2 — Instalacija i punjenje baze `npwa_projekt` (idempotentno)
```sh
cd /home/karlo/Documents/oss2026/naprednoProgramiranjeWebApp/04-projekt/rad/projekt-vina/server
npm install
npm run seed
```
Očekivani ispis: `Baza npwa_projekt je napunjena: 7 vinarija, 8 vina, 2 korisnika.`
Skriptu `npm run seed` smiješ pokrenuti više puta — ne stvara duplikate.

### Korak 3 — Pokreni Express API (Terminal 1)
```sh
cd /home/karlo/Documents/oss2026/naprednoProgramiranjeWebApp/04-projekt/rad/projekt-vina/server
npm start
```
API sluša na `http://127.0.0.1:3001`. (Po potrebi možeš zadati drugi port i tajnu preko `PORT` i `JWT_SECRET`.)

### Korak 4 — Pokreni React klijent (Terminal 2)
```sh
cd /home/karlo/Documents/oss2026/naprednoProgramiranjeWebApp/04-projekt/rad/projekt-vina/client
npm ci
npm run dev
```
Otvori `http://localhost:5173` u Firefoxu.

### Korisne naredbe za provjeru koda
```sh
# Server sintaksa (iz mape server/)
node --check app.js seed.js middleware/auth.js models/*.js routes/*.js

# Klijent lint i produkcijski build (iz mape client/)
npm run lint
npm run build
```

---

## 3. Pregled API endpointa (`/api`)

| Metoda | Putanja | Pristup | Statusi | Opis |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Javno | `201`, `400`, `409` | Registracija novog korisnika (uvijek uloga `korisnik`) |
| `POST` | `/api/auth/login` | Javno | `200`, `400`, `401` | Prijava i izdavanje JWT tokena (`8h`) |
| `POST` | `/api/auth/logout` | Javno | `200` | Potvrda odjave (klijent briše token iz `localStorage`) |
| `GET` | `/api/vina` | Prijavljeni | `200`, `400`, `401` | Sva vina (`populate('vinarija')`), sortirana abecedno po vinariji i nazivu; podržava `?vinarija=` i `?vrsta=` |
| `GET` | `/api/vina/:id` | Prijavljeni | `200`, `400`, `401`, `404` | Detalji jednog vina s podacima vinarije |
| `POST` | `/api/vina` | Samo `admin` | `201`, `400`, `401`, `403` | Unos novog vina |
| `PUT` | `/api/vina/:id` | Samo `admin` | `200`, `400`, `401`, `403`, `404` | Uređivanje postojećeg vina |
| `DELETE` | `/api/vina/:id` | Samo `admin` | `200`, `400`, `401`, `403`, `404` | Brisanje vina |
| `GET` | `/api/vinarije` | Prijavljeni | `200`, `401` | Sve vinarije sortirane abecedno |
| `GET` | `/api/vinarije/:id` | Prijavljeni | `200`, `400`, `401`, `404` | Detalji vinarije i popis njezinih vina |
| `POST` | `/api/vinarije` | Samo `admin` | `201`, `400`, `401`, `403`, `409` | Unos nove vinarije |
| `PUT` | `/api/vinarije/:id` | Samo `admin` | `200`, `400`, `401`, `403`, `404`, `409` | Uređivanje vinarije |
| `DELETE` | `/api/vinarije/:id` | Samo `admin` | `200`, `400`, `401`, `403`, `404`, `409` | Brisanje vinarije — vraća **`409`** ako postoje povezana vina |
| `GET` | `/api/korisnici` | Samo `admin` | `200`, `401`, `403` | Popis korisnika bez `lozinkaHash` |
| `POST` | `/api/korisnici` | Samo `admin` | `201`, `400`, `401`, `403`, `409` | Dodavanje korisnika s odabranom ulogom |
| `PUT` | `/api/korisnici/:id` | Samo `admin` | `200`, `400`, `401`, `403`, `404`, `409` | Izmjena korisnika/uloge (čuva barem jednog admina) |
| `DELETE` | `/api/korisnici/:id` | Samo `admin` | `200`, `400`, `401`, `403`, `404` | Brisanje korisnika (sprječava brisanje samog sebe) |

---

## 4. Pregled React ruta (`client/src/App.jsx`)

| Ruta | Komponenta | Tko smije pristupiti | Napomena / preusmjeravanje |
| --- | --- | --- | --- |
| `/login` | `Login` | Svi | Nakon uspješne prijave vodi na `/` |
| `/register` | `Register` | Svi | Provjera ponovljene lozinke; nakon uspjeha vodi na `/login` |
| `/logout` | `Logout` | Svi | Briše `token` i `korisnik` iz `localStorage` i vodi na `/login` |
| `/` | `ListaVina` | Prijavljeni | Početna lista vina grupirana i sortirana abecedno po vinariji |
| `/vina/:id` | `DetaljiVina` | Prijavljeni | Detalji vina + link na vinariju (`admin` vidi `Uredi` i `Obriši`) |
| `/vina/novo` | `VinoForm` | Samo `admin` | Unos novog vina |
| `/vina/:id/uredi` | `VinoForm` | Samo `admin` | Uređivanje vina |
| `/vinarije` | `ListaVinarija` | Prijavljeni | Popis svih vinarija |
| `/vinarije/:id` | `DetaljiVinarije` | Prijavljeni | Detalji vinarije + njezina vina (`admin` vidi `Uredi` i `Obriši`, poruka kod `409`) |
| `/vinarije/nova` | `VinarijaForm` | Samo `admin` | Unos nove vinarije |
| `/vinarije/:id/uredi` | `VinarijaForm` | Samo `admin` | Uređivanje vinarije |
| `/korisnici` | `Korisnici` | Samo `admin` | Pregled, dodavanje, promjena uloge i brisanje korisnika |
| `*` | `Navigate` | Svi | Vodi na `/` (neprijavljenog na `/login`) |

Kod svakog odgovora **HTTP 401** (nevaljan ili istekao token), `apiFetch` i `AuthProvider` automatski brišu `localStorage` i preusmjeravaju na `/login`.

---

## 5. Brza `curl` provjera za obranu

```sh
# 1. Zaštićena ruta bez tokena -> 401
curl -i http://127.0.0.1:3001/api/vina

# 2. Nevaljan token -> 401
curl -i -H "Authorization: Bearer nevaljan" http://127.0.0.1:3001/api/vina

# 3. Prijava kao admin (kopiraj polje "token" iz odgovora)
curl -i -X POST http://127.0.0.1:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@vina.hr","lozinka":"admin123"}'

# 4. Dohvat vina s tokenom -> 200 (sortirano abecedno po vinariji)
curl -i -H "Authorization: Bearer ZAMIJENI_TOKENOM" http://127.0.0.1:3001/api/vina

# 5. Provjera baze u mongoshu
podman exec npwa-mongodb mongosh npwa_projekt --quiet --eval 'printjson({ vinarije: db.vinarije.countDocuments(), vina: db.vina.countDocuments(), korisnici: db.korisnici.countDocuments() })'
```
