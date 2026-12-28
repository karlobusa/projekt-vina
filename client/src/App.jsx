import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider.jsx'
import { Navigacija } from './components/Navigacija.jsx'
import { ZasticenaRuta } from './components/ZasticenaRuta.jsx'
import { Login } from './components/Login.jsx'
import { Register } from './components/Register.jsx'
import { Logout } from './components/Logout.jsx'
import { ListaVina } from './components/ListaVina.jsx'
import { DetaljiVina } from './components/DetaljiVina.jsx'
import { VinoForm } from './components/VinoForm.jsx'
import { ListaVinarija } from './components/ListaVinarija.jsx'
import { DetaljiVinarije } from './components/DetaljiVinarije.jsx'
import { VinarijaForm } from './components/VinarijaForm.jsx'
import { Korisnici } from './components/Korisnici.jsx'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navigacija />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/logout" element={<Logout />} />

          <Route
            path="/"
            element={(
              <ZasticenaRuta>
                <ListaVina />
              </ZasticenaRuta>
            )}
          />
          <Route
            path="/vina/novo"
            element={(
              <ZasticenaRuta samoAdmin>
                <VinoForm />
              </ZasticenaRuta>
            )}
          />
          <Route
            path="/vina/:id"
            element={(
              <ZasticenaRuta>
                <DetaljiVina />
              </ZasticenaRuta>
            )}
          />
          <Route
            path="/vina/:id/uredi"
            element={(
              <ZasticenaRuta samoAdmin>
                <VinoForm />
              </ZasticenaRuta>
            )}
          />

          <Route
            path="/vinarije"
            element={(
              <ZasticenaRuta>
                <ListaVinarija />
              </ZasticenaRuta>
            )}
          />
          <Route
            path="/vinarije/nova"
            element={(
              <ZasticenaRuta samoAdmin>
                <VinarijaForm />
              </ZasticenaRuta>
            )}
          />
          <Route
            path="/vinarije/:id"
            element={(
              <ZasticenaRuta>
                <DetaljiVinarije />
              </ZasticenaRuta>
            )}
          />
          <Route
            path="/vinarije/:id/uredi"
            element={(
              <ZasticenaRuta samoAdmin>
                <VinarijaForm />
              </ZasticenaRuta>
            )}
          />

          <Route
            path="/korisnici"
            element={(
              <ZasticenaRuta samoAdmin>
                <Korisnici />
              </ZasticenaRuta>
            )}
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
