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
import BookDetails from '../components/library/BookDetails'
import ProfileView from './../components/profile/ProfileView'
import SettingsView from '../components/settings/SettingsView'
import ToastContainer from '../components/ui/ToastContainer'
import Reader from '../components/reader/Reader'
import NewsView from '../components/news/NewsView'

export default function Home() {
    const navigate = useNavigate()
    const [currentUser, setCurrentUser] = useState(getCurrentUser())
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [currentView, setCurrentView] = useState('books')
    // Forcer le re-redering de la page
    const [refreshKey, setRefreshKey] = useState(0)
    const [selectedBook, setSelectedBook] = useState(null)
    const [isDetailsOpen, setIsDetailsOpen] = useState(false)
    // Objet qui contient les données du livre à lire
    const [readerBook, setReaderBook] = useState(null)
    // Booléen qui indique si le composant lecteur est visible ou non
    const [isReaderOpen, setIsReaderOpen] = useState(false)

    useEffect(() => {
        // Vérifier si l'utilisateur est connecté
        const user = getCurrentUser()
        if (!user) {
            console.warn('Aucun utilisateur connecté, redirection vers login')
            navigate('/login')
            return
        }
        console.log('Utilisateur connecté:', user.username)
        setCurrentUser(user)
    }, [navigate])

    // Rafraichir la page quand un livre est ajouter depuis FileUpload
    const handleBookAdded = () => {
        // Récupérer l'utilisateur à jour
        const user = getCurrentUser()
        setCurrentUser(user)
        // Changer la clé pour forcer le re-render
        setRefreshKey(prev => prev + 1)
        // Retourner à la bibliothèque
        setCurrentView('books')
    }

    // Rafraichir la page quand un audiobook est ajouter depuis FileUpload
    const handleAudioBookAdded = () => {
        // Récupérer l'utilisateur à jour
        const user = getCurrentUser()
        setCurrentUser(user)
        // Changer la clé pour forcer le re-render
        setRefreshKey(prev => prev + 1)
        // Retourner à la bibliothèque
        setCurrentView('audiobooks')
    }

    // Menu
    const handleMenuToggle = () => {
        setIsMenuOpen(!isMenuOpen)
    }

    // Change la vue ou déconnecte l’utilisateur
    const handleNavigate = (view) => {
        if (view === 'logout') {
            console.log('Déconnexion de', currentUser?.username)
            logout()
            navigate('/')
            return
        }
        console.log('Navigation vers la vue:', view)
        setCurrentView(view)
    }

    // Actions sur les livres
    const handleAddBook = () => {
        setCurrentView('upload') // Afficher le formulaire d'ajout
    }

    const handleBookClick = (book) => {
        console.log('Livre sélectionné:', book.titre)
        setSelectedBook(book)
        setIsDetailsOpen(true)
    }

    const handleDetailsClose = () => {
        setIsDetailsOpen(false)
        setSelectedBook(null)
    }

    const handleBookUpdate = () => {
        // Rafraîchir l'utilisateur
        const user = getCurrentUser()
        setCurrentUser(user)
        setRefreshKey(prev => prev + 1)
    }

    const handleReadBook = (book) => {
        console.log('Lecture du livre:', book.titre)
        setReaderBook(book)
        setIsReaderOpen(true)
        setIsDetailsOpen(false) 
    }

    // Rendu conditionnel selon la vue
    const renderContent = () => {
        switch (currentView) {
            case 'books':
                const books = getUserBooks().filter(b => b.type === 'pdf')
                return books.length > 0
                    ? <BookGrid type='books' onBookClick={handleBookClick} onAddBook={handleAddBook} />
                    : <EmptyLibrary type="books" onAddBook={handleAddBook}/>

            case 'audiobooks':
                const audiobooks = getUserBooks().filter(b => b.type === 'audio')
                return audiobooks && audiobooks.length > 0
                    ? <BookGrid type='audio' onBookClick={handleBookClick} onAddBook={handleAddBook} />
                    : <EmptyLibrary type="audiobooks" onAddBook={handleAddBook}/>
            
            case 'favorites':
                const favBooks = getUserBooks().filter(b => b.rating === 'heart')
                return favBooks.length > 0
                    ? <BookGrid type='books' onBookClick={handleBookClick} />
                    : <EmptyLibrary type="books" onAddBook={handleAddBook} />

            case 'good':
                const goodBooks = getUserBooks().filter(b => b.rating === 'good')
                return goodBooks.length > 0
                    ? <BookGrid type='books' onBookClick={handleBookClick} />
                    : <EmptyLibrary type="books" onAddBook={handleAddBook} />

            case 'neutral':
                const neutralBooks = getUserBooks().filter(b => b.rating === 'neutral')
                return neutralBooks.length > 0
                    ? <BookGrid type='books' onBookClick={handleBookClick} />
                    : <EmptyLibrary type="books" onAddBook={handleAddBook} />

            case 'bad':
                const badBooks = getUserBooks().filter(b => b.rating === 'meh')
                return badBooks.length > 0
                    ? <BookGrid type='books' onBookClick={handleBookClick} />
                    : <EmptyLibrary type="books" onAddBook={handleAddBook} />

            case 'horrible':
                const horribleBooks = getUserBooks().filter(b => b.rating === 'no')
                return horribleBooks.length > 0
                    ? <BookGrid type='books' onBookClick={handleBookClick} />
                    : <EmptyLibrary type="books" onAddBook={handleAddBook} />

            case 'toread':
                const toReadBooks = getUserBooks().filter(b => b.status === 'not_started')
                return toReadBooks.length > 0
                    ? <BookGrid type='books' onBookClick={handleBookClick} />
                    : <EmptyLibrary type="books" onAddBook={handleAddBook} />

            case 'current':
                const currentBooks = getUserBooks().filter(b => b.status === 'reading')
                return currentBooks.length > 0
                    ? <BookGrid type='books' onBookClick={handleBookClick} />
                    : <EmptyLibrary type="books" onAddBook={handleAddBook} />

            case 'finished':
                const finishedBooks = getUserBooks().filter(b => b.status === 'finished')
                return finishedBooks.length > 0
                    ? <BookGrid type='books' onBookClick={handleBookClick} />
                    : <EmptyLibrary type="books" onAddBook={handleAddBook} />

            case 'stopped':
                const stoppedBooks = getUserBooks().filter(b => b.status === 'abandoned')
                return stoppedBooks.length > 0
                    ? <BookGrid type='books' onBookClick={handleBookClick} />
                    : <EmptyLibrary type="books" onAddBook={handleAddBook} /> 

            case 'profile':
                return <ProfileView user={currentUser} onUpdate={handleBookUpdate}/>
            
            case 'settings':
                return <SettingsView 
                user={currentUser} 
                onUpdate={handleBookUpdate}
                onLogout={() => navigate('/')}
            />
            
            case 'news':
                return <NewsView />
            
            case 'upload':
                return <FileUpload onBookAdded={handleBookAdded} onAudioBookAdded={handleAudioBookAdded}/>
            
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
                onNavigate={handleNavigate}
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

            {selectedBook && (
                <BookDetails 
                    book={selectedBook}
                    isOpen={isDetailsOpen}
                    onClose={handleDetailsClose}
                    onUpdate={handleBookUpdate}
                    onRead={handleReadBook}
                />
            )}

            {isReaderOpen && readerBook && (
                <Reader
                    book={readerBook}
                    onClose={() => {
                        setIsReaderOpen(false)
                        setReaderBook(null)
                    }}
                />
            )}

            {/* Toast notifications */}
            <ToastContainer />
        </div>
    )
}