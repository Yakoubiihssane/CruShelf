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
import ToastContainer from '../components/ui/ToastContainer';
import Reader from '../components/reader/Reader'

export default function Home() {
    const navigate = useNavigate()
    const [currentUser, setCurrentUser] = useState(null)
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [currentView, setCurrentView] = useState('books')
    const [refreshKey, setRefreshKey] = useState(0)
    const [selectedBook, setSelectedBook] = useState(null)
    const [isDetailsOpen, setIsDetailsOpen] = useState(false)
    const [readerBook, setReaderBook] = useState(null)
    const [isReaderOpen, setIsReaderOpen] = useState(false)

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

    const handleBookClick = (book) => {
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
        setReaderBook(book);
        setIsReaderOpen(true);
        setIsDetailsOpen(false); 
    }

    // Render différent selon la vue
    const renderContent = () => {
        switch (currentView) {
            case 'books':
                const books = getUserBooks().filter(b => b.type === 'pdf' || b.type === 'epub')
                return books.length > 0
                    ? <BookGrid type='books' onBookClick={handleBookClick} />
                    : <EmptyLibrary type="books" onAddBook={handleAddBook}/>
            
            case 'audiobooks':
                const audiobooks = getUserBooks().filter(b => b.type === 'audio')
                return audiobooks && audiobooks.length > 0
                    ? <BookGrid type='audio' onBookClick={handleBookClick} />
                    : <EmptyLibrary type="audiobooks" onAddBook={handleAddBook}/>
            
            case 'favorites':
    const favBooks = getUserBooks().filter(b => b.rating === 'heart');
    return favBooks.length > 0
        ? <BookGrid type='books' onBookClick={handleBookClick} />
        : <EmptyLibrary type="books" onAddBook={handleAddBook} />;

case 'good':
    const goodBooks = getUserBooks().filter(b => b.rating === 'good');
    return goodBooks.length > 0
        ? <BookGrid type='books' onBookClick={handleBookClick} />
        : <EmptyLibrary type="books" onAddBook={handleAddBook} />;

case 'neutral':
    const neutralBooks = getUserBooks().filter(b => b.rating === 'neutral');
    return neutralBooks.length > 0
        ? <BookGrid type='books' onBookClick={handleBookClick} />
        : <EmptyLibrary type="books" onAddBook={handleAddBook} />;

case 'bad':
    const badBooks = getUserBooks().filter(b => b.rating === 'meh');
    return badBooks.length > 0
        ? <BookGrid type='books' onBookClick={handleBookClick} />
        : <EmptyLibrary type="books" onAddBook={handleAddBook} />;

case 'horrible':
    const horribleBooks = getUserBooks().filter(b => b.rating === 'no');
    return horribleBooks.length > 0
        ? <BookGrid type='books' onBookClick={handleBookClick} />
        : <EmptyLibrary type="books" onAddBook={handleAddBook} />;

case 'toread':
    const toReadBooks = getUserBooks().filter(b => b.status === 'not_started');
    return toReadBooks.length > 0
        ? <BookGrid type='books' onBookClick={handleBookClick} />
        : <EmptyLibrary type="books" onAddBook={handleAddBook} />;

case 'current':
    const currentBooks = getUserBooks().filter(b => b.status === 'reading');
    return currentBooks.length > 0
        ? <BookGrid type='books' onBookClick={handleBookClick} />
        : <EmptyLibrary type="books" onAddBook={handleAddBook} />;

case 'finished':
    const finishedBooks = getUserBooks().filter(b => b.status === 'finished');
    return finishedBooks.length > 0
        ? <BookGrid type='books' onBookClick={handleBookClick} />
        : <EmptyLibrary type="books" onAddBook={handleAddBook} />;

case 'stopped':
    const stoppedBooks = getUserBooks().filter(b => b.status === 'abandoned');
    return stoppedBooks.length > 0
        ? <BookGrid type='books' onBookClick={handleBookClick} />
        : <EmptyLibrary type="books" onAddBook={handleAddBook} />; 

            case 'profile':
                return <ProfileView user={currentUser} />
            
            case 'settings':
                return <SettingsView 
        user={currentUser} 
        onUpdate={handleBookUpdate}
        onLogout={() => navigate('/')}
    />;
            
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