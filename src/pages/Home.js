import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCurrentUser, logout } from '../utils/storage'
import Navbar from '../components/layout/Navbar'
import Sidebar from '../components/layout/Sidebar'
import '../styles/Home.css'

export default function Home() {
    const navigate = useNavigate()
    const [currentUser, setCurrentUser] = useState(null)
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [currentView, setCurrentView] = useState('books')

    useEffect(() => {
        // Récupérer l'utilisateur connecté
        const user = getCurrentUser()
        
        // Si pas d'utilisateur, rediriger vers login
        if (!user) {
            navigate('/login')
            return
        }
        
        setCurrentUser(user)
    }, [navigate]) 

    const handleMenuToggle = () => {
        setIsMenuOpen(!isMenuOpen)
    }

    const handleNavigate = (view) => {
        if (view === 'logout') {
            logout()
            navigate('/')
            return
        }
        setCurrentView(view)
    }

    if (!currentUser) {
        return (
            <div>
                <p>Chargement...</p>
            </div>
        )
    }

    return (
        <div className="home-container">
            <Navbar 
                username={currentUser.username} 
                onMenuToggle={handleMenuToggle}
            />
            
            <Sidebar 
                isOpen={isMenuOpen}
                onClose={() => setIsMenuOpen(false)}
                onNavigate={handleNavigate}
                currentView={currentView}
            />
            
            <div className="home-content">
                <h1>
                    Vue actuelle : {currentView}
                </h1>
            </div>
        </div>
    )
}