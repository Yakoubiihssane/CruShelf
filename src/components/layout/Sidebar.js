import { useState } from 'react'
import { X, Library, Book, Headphones, User, Settings, FolderOpen, Bell, LogOut, ChevronRight, Heart, ThumbsUp, ThumbsDown, BookMarked, XCircle } from 'lucide-react'
import '../../styles/Sidebar.css'

export default function Sidebar({ isOpen, onClose, onNavigate, currentView }) {
    const [libraryOpen, setLibraryOpen] = useState(false)
    const [categoriesOpen, setCategoriesOpen] = useState(false)

    const handleNavigation = (view) => {
        onNavigate(view)
        onClose()
    }

    const toggleLibrary = () => {
        setLibraryOpen(!libraryOpen)
    }

    const toggleCategories = () => {
        setCategoriesOpen(!categoriesOpen)
    }

    return (
        <>
            {/* Overlay */}
            <div 
                className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
                onClick={onClose}
            />

            {/* Sidebar */}
            <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
                {/* Header */}
                <div className="sidebar-header">
                    <div className="sidebar-title">
                        <Library size={24} />
                        Menu
                    </div>
                    <button className="sidebar-close" onClick={onClose}>
                        <X size={24} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="sidebar-nav">
                    {/* Section Bibliothèque */}
                    <div className="sidebar-section">
                        <div className="sidebar-section-title">Bibliothèque</div>
                        <ul className="sidebar-menu">
                            {/* Ma bibliothèque avec sous-menu */}
                            <li 
                                className={`sidebar-item ${libraryOpen ? 'active' : ''}`}
                                onClick={toggleLibrary}
                            >
                                <Library size={20} />
                                <span>Ma bibliothèque</span>
                                <ChevronRight 
                                    size={18} 
                                    className={`sidebar-chevron ${libraryOpen ? 'open' : ''}`}
                                />
                            </li>
                            
                            {/* Sous-menu Bibliothèque */}
                            <ul className={`sidebar-submenu ${libraryOpen ? 'open' : ''}`}>
                                <li 
                                    className={`sidebar-subitem ${currentView === 'books' ? 'active' : ''}`}
                                    onClick={() => handleNavigation('books')}
                                >
                                    <Book size={18} />
                                    <span>Mes livres</span>
                                </li>
                                <li 
                                    className={`sidebar-subitem ${currentView === 'audiobooks' ? 'active' : ''}`}
                                    onClick={() => handleNavigation('audiobooks')}
                                >
                                    <Headphones size={18} />
                                    <span>Mes audiobooks</span>
                                </li>
                            </ul>

                            {/* Catégories avec sous-menu */}
                            <li 
                                className={`sidebar-item ${categoriesOpen ? 'active' : ''}`}
                                onClick={toggleCategories}
                            >
                                <FolderOpen size={20} />
                                <span>Catégories</span>
                                <ChevronRight 
                                    size={18} 
                                    className={`sidebar-chevron ${categoriesOpen ? 'open' : ''}`}
                                />
                            </li>
                            
                            {/* Sous-menu Catégories */}
                            <ul className={`sidebar-submenu ${categoriesOpen ? 'open' : ''}`}>
                                <li 
                                    className={`sidebar-subitem ${currentView === 'favorites' ? 'active' : ''}`}
                                    onClick={() => handleNavigation('favorites')}
                                >
                                    <Heart size={18} />
                                    <span>Mes coups de cœur</span>
                                </li>
                                <li 
                                    className={`sidebar-subitem ${currentView === 'good' ? 'active' : ''}`}
                                    onClick={() => handleNavigation('good')}
                                >
                                    <ThumbsUp size={18} />
                                    <span>Pas mal</span>
                                </li>
                                <li 
                                    className={`sidebar-subitem ${currentView === 'bad' ? 'active' : ''}`}
                                    onClick={() => handleNavigation('bad')}
                                >
                                    <ThumbsDown size={18} />
                                    <span>Umm... No</span>
                                </li>
                                <li 
                                    className={`sidebar-subitem ${currentView === 'toread' ? 'active' : ''}`}
                                    onClick={() => handleNavigation('toread')}
                                >
                                    <BookMarked size={18} />
                                    <span>À lire</span>
                                </li>
                                <li 
                                    className={`sidebar-subitem ${currentView === 'stopped' ? 'active' : ''}`}
                                    onClick={() => handleNavigation('stopped')}
                                >
                                    <XCircle size={18} />
                                    <span>Arrêté</span>
                                </li>
                            </ul>
                        </ul>
                    </div>

                    {/* Section Compte */}
                    <div className="sidebar-section">
                        <div className="sidebar-section-title">Compte</div>
                        <ul className="sidebar-menu">
                            <li 
                                className={`sidebar-item ${currentView === 'profile' ? 'active' : ''}`}
                                onClick={() => handleNavigation('profile')}
                            >
                                <User size={20} />
                                <span>Profile</span>
                            </li>
                            <li 
                                className={`sidebar-item ${currentView === 'settings' ? 'active' : ''}`}
                                onClick={() => handleNavigation('settings')}
                            >
                                <Settings size={20} />
                                <span>Paramètres</span>
                            </li>
                        </ul>
                    </div>

                    {/* Section Autres */}
                    <div className="sidebar-section">
                        <div className="sidebar-section-title">Autres</div>
                        <ul className="sidebar-menu">
                            <li 
                                className={`sidebar-item ${currentView === 'news' ? 'active' : ''}`}
                                onClick={() => handleNavigation('news')}
                            >
                                <Bell size={20} />
                                <span>Quoi de nouveau ?</span>
                            </li>
                        </ul>
                    </div>
                </nav>

                {/* Footer avec déconnexion */}
                <div className="sidebar-footer">
                    <button className="sidebar-logout" onClick={() => handleNavigation('logout')}>
                        <LogOut size={20} />
                        Déconnexion
                    </button>
                </div>
            </aside>
        </>
    )
}