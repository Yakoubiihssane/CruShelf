import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCurrentUser, logout } from '../utils/storage'
import Navbar from '../components/layout/Navbar'
import Sidebar from '../components/layout/Sidebar'
import EmptyLibrary from '../components/library/EmptyLibrary'
import '../styles/Home.css'

export default function Home() {
    const navigate = useNavigate()
    const [currentUser, setCurrentUser] = useState(null)
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [currentView, setCurrentView] = useState('books')

    useEffect(() => {
        // Vérifier si l'utilisateur est connecté
        const user = getCurrentUser()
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

    const handleAddBook = () => {
        alert('Fonctionnalité "Ajouter un livre" à venir !')
        // On va coder ça plus tard
    }

    if (!currentUser) {
        return <div>Chargement...</div>
    }

    // Render différent selon la vue
    const renderContent = () => {
        switch (currentView) {
        case 'books':
            // Pour l'instant, on affiche toujours l'empty state
            // Plus tard on vérifiera si l'utilisateur a des livres
            return <EmptyLibrary type="books" onAddBook={handleAddBook} />
        
        case 'audiobooks':
            return <EmptyLibrary type="audiobooks" onAddBook={handleAddBook} />
        
        case 'profile':
            return (
                <div>
                    <h2>Profile de {currentUser.username}</h2>
                    <p>Vue Profile à venir...</p>
                </div>
            )
        
        case 'settings':
            return (
                <div>
                    <h2>Paramètres</h2>
                    <p>Vue Paramètres à venir...</p>
                </div>
            )
        
        case 'categories':
            return (
                <div>
                    <h2>Catégories</h2>
                    <p>Vue Catégories à venir...</p>
                </div>
            )
        
        case 'news':
            return (
                <div>
                    <h2>Quoi de nouveau ?</h2>
                    <p>Vue Nouveautés à venir...</p>
                </div>
            )
        
        default:
            return <EmptyLibrary type="books" onAddBook={handleAddBook} />
        }
    }

    return (
        <div className="home-container">
            <Navbar 
                username={currentUser.username} 
                onMenuToggle={handleMenuToggle}
                onNavigate={handleNavigate}
                onClose={() => setIsMenuOpen(false)}
            />
            
            <Sidebar 
                isOpen={isMenuOpen}
                onClose={() => setIsMenuOpen(false)}
                onNavigate={handleNavigate}
                currentView={currentView}
            />
            
            <div className="home-content">
                {renderContent()}
            </div>
        </div>
    )
}