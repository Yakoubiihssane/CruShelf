import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCurrentUser, getUserBooks, logout  } from '../utils/storage'
import Navbar from '../components/layout/Navbar'
import Sidebar from '../components/layout/Sidebar'
import EmptyLibrary from '../components/library/EmptyLibrary'
import '../styles/Home.css'
import Snowfall from 'react-snowfall'
import FileUpload from '../components/library/FileUpload'
import BookGrid from '../components/library/BookGrid'

export default function Home() {
    const navigate = useNavigate()
    const [currentUser, setCurrentUser] = useState(null)
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [currentView, setCurrentView] = useState('books')
    const [refreshKey, setRefreshKey] = useState(0)

    const handleBookAdded = () => {
        // Rafraîchir l'utilisateur
        const user = getCurrentUser()
        setCurrentUser(user)
        // Changer la clé pour forcer le re-render
        setRefreshKey(prev => prev + 1)
        // Retourner à la bibliothèque
        setCurrentView('books')
    }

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

    if (!currentUser) {
        return <div>Chargement...</div>
    }

    const handleAddBook = () => {
        setCurrentView('upload')
    }

    // Render différent selon la vue
    const renderContent = () => {
        switch (currentView) {
            case 'books':
                const books = getUserBooks('pdf') || getUserBooks('epub')
                return books && books.length > 0
                    ? <BookGrid type={books} onBookClick={(book) => alert('Modal à venir : ' + book.titre)} />
                    : <EmptyLibrary type="books" onAddBook={handleAddBook}/>
            
            case 'audiobooks':
                const audiobooks = getUserBooks('audio')
                return audiobooks && audiobooks.length > 0
                    ? <BookGrid type='audio' onBookClick={(book) => alert('Modal à venir : ' + book.titre)} />
                    : <EmptyLibrary type="audiobooks" onAddBook={handleAddBook}/>
            
            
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
            
            case 'upload':
                return <FileUpload onBookAdded={handleBookAdded}/>
            
            default:
                return <EmptyLibrary type="books" />
        }
    }

    return (
        <div className="home-container">
            <Snowfall color='white' />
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
                {renderContent()}
            </div>
        </div>
    )
}