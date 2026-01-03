import './styles/App.css'

// Pages principales de l'application
import Welcome from './pages/Welcome'
import Home from './pages/Home'
import Register from './pages/Register'
import Login from './pages/Login'

// React Router pour gérer la navigation
import { BrowserRouter, Routes, Route } from 'react-router-dom'

export default function App() {
  return (
    <>
      {/* Activer le routage basé sur l'URL */}
      <BrowserRouter>
        {/* Conteneur pour toutes les routes définies */}
        <Routes>
          <Route path='/' element={<Welcome />} />
          <Route path='/register' element={<Register />} />
          <Route path='/login' element={<Login />} />
          <Route path='/home' element={<Home />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}