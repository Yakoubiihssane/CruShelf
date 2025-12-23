import { useState } from 'react';
import { 
X, 
  Library, 
  Book, 
  Headphones, 
  User, 
  Settings, 
  Bell,
  LogOut,
  ChevronRight,
  Heart,
  Smile,
  Meh,
  Frown,
  XCircle,
  BookOpen,
  PlayCircle,
  CheckCircle,
  StopCircle
} from 'lucide-react';
import '../../styles/Sidebar.css';

export default function Sidebar({ isOpen, onClose, onNavigate, currentView }) {
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [ratingsOpen, setRatingsOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  const handleNavigation = (view) => {
    onNavigate(view);
    onClose();
  };

  const toggleLibrary = () => {
    setLibraryOpen(!libraryOpen);
  };

  const toggleRatings = () => {
    setRatingsOpen(!ratingsOpen);
  };

  const toggleStatus = () => {
    setStatusOpen(!statusOpen);
  };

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
              
              {/* Sous-menu */}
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
            </ul>
          </div>

          {/* Section Filtres par Note */}
          <div className="sidebar-section">
            <div className="sidebar-section-title">Par note</div>
            <ul className="sidebar-menu">
              <li 
                className={`sidebar-item ${ratingsOpen ? 'active' : ''}`}
                onClick={toggleRatings}
              >
                <Heart size={20} />
                <span>Mes notes</span>
                <ChevronRight 
                  size={18} 
                  className={`sidebar-chevron ${ratingsOpen ? 'open' : ''}`}
                />
              </li>
              
              <ul className={`sidebar-submenu ${ratingsOpen ? 'open' : ''}`}>
                <li 
                  className={`sidebar-subitem ${currentView === 'favorites' ? 'active' : ''}`}
                  onClick={() => handleNavigation('favorites')}
                >
                  <span>❤️</span>
                  <span>Coup de cœur</span>
                </li>
                <li 
                  className={`sidebar-subitem ${currentView === 'good' ? 'active' : ''}`}
                  onClick={() => handleNavigation('good')}
                >
                  <span>🙂</span>
                  <span>Pas mal</span>
                </li>
                <li 
                  className={`sidebar-subitem ${currentView === 'neutral' ? 'active' : ''}`}
                  onClick={() => handleNavigation('neutral')}
                >
                  <span>😐</span>
                  <span>Neutre</span>
                </li>
                <li 
                  className={`sidebar-subitem ${currentView === 'bad' ? 'active' : ''}`}
                  onClick={() => handleNavigation('bad')}
                >
                  <span>😕</span>
                  <span>Pas trop</span>
                </li>
                <li 
                  className={`sidebar-subitem ${currentView === 'horrible' ? 'active' : ''}`}
                  onClick={() => handleNavigation('horrible')}
                >
                  <span>❌</span>
                  <span>Big No</span>
                </li>
              </ul>
            </ul>
          </div>

          {/* Section Filtres par Statut */}
          <div className="sidebar-section">
            <div className="sidebar-section-title">Par statut</div>
            <ul className="sidebar-menu">
              <li 
                className={`sidebar-item ${statusOpen ? 'active' : ''}`}
                onClick={toggleStatus}
              >
                <BookOpen size={20} />
                <span>Mes statuts</span>
                <ChevronRight 
                  size={18} 
                  className={`sidebar-chevron ${statusOpen ? 'open' : ''}`}
                />
              </li>
              
              <ul className={`sidebar-submenu ${statusOpen ? 'open' : ''}`}>
                <li 
                  className={`sidebar-subitem ${currentView === 'toread' ? 'active' : ''}`}
                  onClick={() => handleNavigation('toread')}
                >
                  <Book size={18} />
                  <span>À lire</span>
                </li>
                <li 
                  className={`sidebar-subitem ${currentView === 'current' ? 'active' : ''}`}
                  onClick={() => handleNavigation('current')}
                >
                  <PlayCircle size={18} />
                  <span>En cours</span>
                </li>
                <li 
                  className={`sidebar-subitem ${currentView === 'finished' ? 'active' : ''}`}
                  onClick={() => handleNavigation('finished')}
                >
                  <CheckCircle size={18} />
                  <span>Terminés</span>
                </li>
                <li 
                  className={`sidebar-subitem ${currentView === 'stopped' ? 'active' : ''}`}
                  onClick={() => handleNavigation('stopped')}
                >
                  <StopCircle size={18} />
                  <span>Abandonnés</span>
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
  );
}